// Le socle d'abord (polices, jetons, page, relief, soir), puis ce qui est propre au site.
import '../vendor/socle/polices/polices.css';
import '../vendor/socle/jetons.css';
import '../vendor/socle/base.css';
import '../vendor/socle/luxe.css';
import '../vendor/socle/luxe-nuit.css';
import '../vendor/socle/barre.css';
import '../vendor/socle/naviguer.css';
// L'aubergine et la sarcelle du Vinatier, à la place du pétrole : feuille fabriquée par outils/teinte.py du socle.
import '../vendor/couleurs.css';
// Le socle n'a pas l'italique du texte : même famille, même dessin.
import '@fontsource-variable/atkinson-hyperlegible-next/wght-italic.css';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource/opendyslexic/400.css';
import '@fontsource/opendyslexic/700.css';
import './styles/base.css';
// « Retour » et « i » : une seule écoute pour toute la page.
import '../vendor/socle/naviguer.js';
import { boot } from './app/boot';
import { startApplyingPreferences } from './features/preferences/preferencesStore';

// Rien ici n'importe le contenu : `boot` le choisit d'abord, puis importe l'application.
startApplyingPreferences();

const root = document.getElementById('root');
if (!root) throw new Error('Élément #root introuvable');

void boot(root);
