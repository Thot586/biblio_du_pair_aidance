import { useState } from 'react';
import type { DocumentBlock, ImageBlock } from '@/content/types';
import { publishedExtension, type PublishedExtension } from '@/shared/lib/publishedFile';
import { FileIcon } from '@/shared/ui/icons';
import { InlineText } from '@/shared/ui/InlineText';
import { stripInline } from '@/shared/ui/inlineText/parseInline';
import row from '@/shared/ui/LinkRow.module.css';
import styles from './FileBlocks.module.css';

export function ImageView({ block }: { block: ImageBlock }) {
  const [failed, setFailed] = useState(false);
  const extension = publishedExtension(block.url);
  return (
    <figure className={styles.figure}>
      {failed || !extension || extension === 'pdf' ? (
        <p className={styles.missing}>Cette image n’est plus disponible.</p>
      ) : (
        <img
          className="lx-niche lx-niche--petite"
          // Le serveur des fichiers ne rend une image à un autre site qu'à cette condition.
          crossOrigin="anonymous"
          loading="lazy"
          src={block.url}
          alt={stripInline(block.alt)}
          onError={() => setFailed(true)}
        />
      )}
      {(block.caption || block.credit) && (
        <figcaption className={styles.legend}>
          {block.caption && (
            <span>
              <InlineText text={block.caption} />
            </span>
          )}
          {block.credit && (
            <span className={styles.credit}>
              Crédit : <InlineText text={block.credit} />
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}

const FORMATS: Record<PublishedExtension, string> = {
  pdf: 'PDF',
  png: 'image PNG',
  jpg: 'image JPG',
  webp: 'image WebP',
};

export function DocumentView({ block }: { block: DocumentBlock }) {
  const extension = publishedExtension(block.url);
  // Le serveur fait télécharger un PDF ; une image s'affiche, donc à part pour garder sa page.
  const opensApart = extension !== undefined && extension !== 'pdf';
  return (
    <div className={`lx-carte ${row.row} ${styles.document}`}>
      <span className={row.lead}>
        <FileIcon className={styles.icon} />
      </span>
      <span className={row.text}>
        {extension ? (
          <a
            href={block.url}
            className={`${row.title} ${styles.link}`}
            {...(opensApart && { target: '_blank', rel: 'noreferrer' })}
          >
            {stripInline(block.title)}
            <span className={styles.format}> ({FORMATS[extension]})</span>
            {opensApart && (
              <span className="visually-hidden"> (s’ouvre dans un nouvel onglet)</span>
            )}
          </a>
        ) : (
          <>
            <span>{stripInline(block.title)}</span>
            <span className={row.detail}>Ce document n’est pas disponible.</span>
          </>
        )}
        {block.description && (
          <span className={row.detail}>
            <InlineText text={block.description} />
          </span>
        )}
        {block.credit && (
          <span className={row.detail}>
            Crédit : <InlineText text={block.credit} />
          </span>
        )}
      </span>
    </div>
  );
}
