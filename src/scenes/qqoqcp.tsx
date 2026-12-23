import { editorial } from '@/content/editorial';
import { appear, Card, during, Label, Lines, lerp, Stage } from '@/features/scene-player/kit';
import type { SceneDefinition, SceneFrame } from '@/features/scene-player/types';

const exemples = editorial.sceneVisuals['qqoqcp'];

interface Question {
  word: string;
  x: number;
  y: number;
}

const CARD_WIDTH = 190;
const CARD_HEIGHT = 64;

const QUESTIONS: readonly Question[] = [
  { word: 'Quoi ?', x: 20, y: 24 },
  { word: 'Qui ?', x: 225, y: 24 },
  { word: 'Où ?', x: 430, y: 24 },
  { word: 'Quand ?', x: 20, y: 352 },
  { word: 'Comment ?', x: 225, y: 352 },
  { word: 'Pourquoi ?', x: 430, y: 352 },
];

/** Une réponse courte par étape, coupée à la main pour tenir dans la carte centrale. */
const ANSWERS: readonly (readonly string[])[] = [
  [exemples.quoiUn, exemples.quoiDeux],
  [exemples.quiUn, exemples.quiDeux],
  [exemples.ou],
  [exemples.quandUn, exemples.quandDeux],
  [exemples.commentUn, exemples.commentDeux],
  [exemples.pourquoiUn, exemples.pourquoiDeux],
  [exemples.conclusion],
];

const LAST_STEP = 6;

function QuestionsVisual(frame: SceneFrame) {
  const allDone = during(frame, [LAST_STEP]);
  return (
    <Stage>
      <Card x={40} y={112} width={560} height={216} stroke="line" corner={28}>
        <Label x={320} y={160} anchor="middle" size={24} weight={700} display>
          {exemples.theme}
        </Label>
        <line x1={80} y1={182} x2={560} y2={182} stroke="var(--scene-line)" strokeWidth={2} />
        {ANSWERS.map((lines, index) => (
          <Lines
            key={lines[0]}
            x={320}
            y={lines.length === 1 ? 262 : 246}
            anchor="middle"
            weight={700}
            color={index === LAST_STEP ? 'accent' : 'ink'}
            opacity={during(frame, [index])}
            lines={lines}
          />
        ))}
      </Card>
      {QUESTIONS.map((question, index) => {
        const shown = appear(frame, index, 0, 0.4);
        const top = lerp(question.y + 14, question.y, shown);
        const textY = top + 43;
        const textX = question.x + CARD_WIDTH / 2;
        return (
          <g key={question.word} opacity={shown}>
            <Card
              x={question.x}
              y={top}
              width={CARD_WIDTH}
              height={CARD_HEIGHT}
              fill="accentSoft"
              corner={14}
            >
              <Label x={textX} y={textY} anchor="middle" size={28} weight={700}>
                {question.word}
              </Label>
            </Card>
            <Card
              x={question.x}
              y={top}
              width={CARD_WIDTH}
              height={CARD_HEIGHT}
              fill="accent"
              corner={14}
              opacity={Math.max(during(frame, [index]), allDone)}
            >
              <Label x={textX} y={textY} anchor="middle" size={28} weight={700} color="paper">
                {question.word}
              </Label>
            </Card>
          </g>
        );
      })}
    </Stage>
  );
}

const scene: SceneDefinition = {
  id: 'qqoqcp',
  ...editorial.scenes['qqoqcp'],
  Visual: QuestionsVisual,
};

export default scene;
