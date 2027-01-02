"""Rend chaque animation en vidéo MP4 (1280 x 720), à partir de la page de développement #/video.

Il faut Python avec Playwright (pip install playwright, puis playwright install chromium), ffmpeg,
et le serveur de développement lancé (npm run dev). Exemples :

    python scripts/render_scenes.py                 toutes les animations
    python scripts/render_scenes.py pubmed zotero   seulement celles-ci
    python scripts/render_scenes.py --images 4 pubmed  quatre images fixes, pour vérifier avant de filmer

Les vidéos vont dans public/videos. Leur poids et l'empreinte de leurs textes vont dans
src/scenes/videos.json : le lecteur propose de les télécharger tant que ces textes sont affichés.
"""

import argparse
import asyncio
import json
import re
import subprocess
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
VIDEOS = ROOT / 'public' / 'videos'
INDEX = ROOT / 'src' / 'scenes' / 'videos.json'
FPS = 24
WIDTH, HEIGHT = 1280, 720


def scene_ids() -> list[str]:
    registry = (ROOT / 'src' / 'scenes' / 'registry.ts').read_text(encoding='utf-8')
    return re.findall(r"^\s+'?([\w-]+)'?: \(\) => import", registry, re.M)


async def open_scene(browser, base: str, scene: str):
    page = await browser.new_page(viewport={'width': WIDTH, 'height': HEIGHT})
    await page.goto(f'{base}?scene={scene}#/video')
    await page.wait_for_function('window.sceneVideo !== undefined')
    await page.evaluate('document.fonts.ready')
    return page


async def frame(page, time_ms: float) -> bytes:
    await page.evaluate(
        '(t) => new Promise((done) => { window.sceneVideo.show(t);'
        ' requestAnimationFrame(() => requestAnimationFrame(done)); })',
        time_ms,
    )
    return await page.screenshot(
        type='jpeg', quality=92, clip={'x': 0, 'y': 0, 'width': WIDTH, 'height': HEIGHT}
    )


async def stills(browser, base: str, scene: str, count: int, out: Path) -> None:
    page = await open_scene(browser, base, scene)
    duration = await page.evaluate('window.sceneVideo.durationMs')
    for index in range(count):
        time_ms = duration * index / max(1, count - 1) - (1 if index == count - 1 else 0)
        (out / f'{scene}-{index + 1}.jpg').write_bytes(await frame(page, time_ms))
    await page.close()


async def film(browser, base: str, scene: str) -> dict:
    page = await open_scene(browser, base, scene)
    duration = await page.evaluate('window.sceneVideo.durationMs')
    texts = await page.evaluate('window.sceneVideo.texts')
    temporary = VIDEOS / f'{scene}.en-cours.mp4'
    final = VIDEOS / f'{scene}.mp4'
    encoder = subprocess.Popen(
        ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS),
         '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24',
         '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(temporary)],
        stdin=subprocess.PIPE,
    )
    frames = int(duration * FPS / 1000)
    for index in range(frames):
        encoder.stdin.write(await frame(page, index * 1000 / FPS))
    encoder.stdin.close()
    if encoder.wait() != 0:
        temporary.unlink(missing_ok=True)
        raise RuntimeError(f'ffmpeg a échoué pour {scene}')
    temporary.replace(final)
    await page.close()
    return {'bytes': final.stat().st_size, 'texts': texts}


async def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('scenes', nargs='*')
    parser.add_argument('--base', default='http://localhost:5173/biblio_du_pair_aidance/')
    parser.add_argument('--images', type=int, default=0, help='images fixes seulement')
    parser.add_argument('--parallele', type=int, default=2)
    args = parser.parse_args()
    scenes = args.scenes or scene_ids()

    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch()
        if args.images:
            out = ROOT / 'videos-images'
            out.mkdir(exist_ok=True)
            for scene in scenes:
                await stills(browser, args.base, scene, args.images, out)
            print(f'Images dans {out}')
            return

        VIDEOS.mkdir(parents=True, exist_ok=True)
        index = json.loads(INDEX.read_text(encoding='utf-8')) if INDEX.exists() else {}
        limit = asyncio.Semaphore(args.parallele)

        async def one(scene: str) -> None:
            async with limit:
                index[scene] = await film(browser, args.base, scene)
                size = index[scene]['bytes']
                print(f'{scene} : {size / 1e6:.1f} Mo')

        await asyncio.gather(*(one(scene) for scene in scenes))
        ordered = {scene: index[scene] for scene in scene_ids() if scene in index}
        INDEX.write_text(json.dumps(ordered, indent=2) + '\n', encoding='utf-8')
        await browser.close()


if __name__ == '__main__':
    asyncio.run(main())
