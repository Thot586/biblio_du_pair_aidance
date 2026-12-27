/* Les modules du socle (vendor/socle) sont écrits en JavaScript : leurs types sont ici. */
declare module '*/vendor/socle/barre.js' {
  export function suisLaBarre(barre: HTMLElement): () => void;
}

declare module '*/vendor/socle/ecran.js' {
  export function regleLEcran(): void;
}
