/* Les modules du socle (vendor/socle) sont écrits en JavaScript : leurs types sont ici. */
declare module '*/vendor/socle/barre.js' {
  export function suisLaBarre(barre: HTMLElement): () => void;
}

declare module '*/vendor/socle/ecran.js' {
  export function regleLEcran(): void;
}

declare module '*/vendor/socle/naviguer.js' {
  /** Le geste « retour » du téléphone et Échap appellent `ferme`. Rend la fonction qui arrête. */
  export function quandOnFerme(ferme: () => void): () => void;
}
