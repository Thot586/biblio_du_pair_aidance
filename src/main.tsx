import '@fontsource-variable/atkinson-hyperlegible-next/wght.css';
import '@fontsource-variable/atkinson-hyperlegible-next/wght-italic.css';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource/opendyslexic/400.css';
import '@fontsource/opendyslexic/700.css';
import './styles/base.css';
import { boot } from './app/boot';
import { startApplyingPreferences } from './features/preferences/preferencesStore';

// Rien ici n'importe le contenu : `boot` le choisit d'abord, puis importe l'application.
startApplyingPreferences();

const root = document.getElementById('root');
if (!root) throw new Error('Élément #root introuvable');

void boot(root);
