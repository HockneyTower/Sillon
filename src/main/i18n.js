// UI strings. To add a language: copy the `en` block, keep the same keys,
// translate the values, name it with the ISO code, and add its native name to LABELS.
const LABELS = { en: 'English', fr: 'Français' };

const STRINGS = {
  en: {
    langMenu: 'Language', sysLang: 'System language (auto)',
    show: 'Show window', playpause: 'Play / Pause', next: 'Next', previous: 'Previous',
    sleepMenu: 'Sleep timer…', sleepCancelMenu: 'Cancel sleep timer',
    sleepTitle: 'Sleep timer', sleepLabel: 'Pause playback in', sleepUnit: 'min',
    sleepStart: 'Start', sleepStop: 'Cancel timer', sleepActive: 'Playback pauses in %s',
    sleepMore: 'More', sleepLess: 'Less',
    toggleCloseToTray: 'Close to tray instead of quitting',
    toggleNotifs: 'Track change notifications',
    toggleAwake: 'Keep awake while playing',
    toggleAutostart: 'Launch at login (minimized)',
    about: 'About', aboutTitle: 'About',
    aboutTagline: 'Unofficial Qobuz desktop client for Linux.',
    aboutDisclaimer: 'Independent project, not affiliated with or endorsed by Qobuz.',
    aboutLicense: 'Released under the', aboutSource: 'Source code on GitHub', aboutCredits: 'Credits',
    aboutIconCredit: 'Icon “Vinyl records” by BenBois, from Openclipart (CC0, public domain).',
    aboutBuiltWith: 'Built with Electron, electron-updater and mpris-service.',
    aboutLicensesBtn: 'Open-source licenses',
    check: 'Check for updates', quit: 'Quit',
    paused: 'paused', updating: 'Downloading update: %s%',
    upTitle: 'Update available', upMsg: 'A new version (%s) is available.',
    upDetail: 'Download it now?', dl: 'Download', later: 'Later',
    readyTitle: 'Update ready', readyMsg: 'Version %s is ready.',
    readyDetail: 'Restart to install it?', restart: 'Restart now',
    upToDateTitle: 'Up to date', upToDate: 'You are running the latest version.',
    checkErrTitle: 'Update check failed',
    devOnly: 'Auto-update only works on the packaged version (AppImage).',
    offlineTitle: 'You are offline',
    offlineMsg: 'Cannot reach Qobuz. Retrying automatically…'
  },
  fr: {
    langMenu: 'Langue', sysLang: 'Langue du système (auto)',
    show: 'Afficher la fenêtre', playpause: 'Lecture / Pause', next: 'Suivant', previous: 'Précédent',
    sleepMenu: 'Minuterie de veille…', sleepCancelMenu: 'Annuler la minuterie',
    sleepTitle: 'Minuterie de veille', sleepLabel: 'Mettre en pause dans', sleepUnit: 'min',
    sleepStart: 'Démarrer', sleepStop: 'Annuler la minuterie', sleepActive: 'Pause de la lecture dans %s',
    sleepMore: 'Plus', sleepLess: 'Moins',
    toggleCloseToTray: 'Réduire dans la zone de notification à la fermeture',
    toggleNotifs: 'Notifications des morceaux',
    toggleAwake: 'Empêcher la mise en veille pendant la lecture',
    toggleAutostart: 'Lancer à l’ouverture de session (réduit)',
    about: 'À propos', aboutTitle: 'À propos',
    aboutTagline: 'Client de bureau Qobuz non officiel pour Linux.',
    aboutDisclaimer: 'Projet indépendant, non affilié à Qobuz et non approuvé par Qobuz.',
    aboutLicense: 'Publié sous licence', aboutSource: 'Code source sur GitHub', aboutCredits: 'Crédits',
    aboutIconCredit: 'Icône « Vinyl records » par BenBois, via Openclipart (CC0, domaine public).',
    aboutBuiltWith: 'Construit avec Electron, electron-updater et mpris-service.',
    aboutLicensesBtn: 'Licences open source',
    check: 'Vérifier les mises à jour', quit: 'Quitter',
    paused: 'en pause', updating: 'Téléchargement de la mise à jour : %s%',
    upTitle: 'Mise à jour disponible', upMsg: 'Une nouvelle version (%s) est disponible.',
    upDetail: 'La télécharger maintenant ?', dl: 'Télécharger', later: 'Plus tard',
    readyTitle: 'Mise à jour prête', readyMsg: 'La version %s est prête.',
    readyDetail: 'Redémarrer pour l’installer ?', restart: 'Redémarrer maintenant',
    upToDateTitle: 'À jour', upToDate: 'Vous utilisez la dernière version.',
    checkErrTitle: 'Vérification impossible',
    devOnly: 'La mise à jour automatique ne fonctionne que sur la version packagée (AppImage).',
    offlineTitle: 'Vous êtes hors ligne',
    offlineMsg: 'Impossible de joindre Qobuz. Nouvelle tentative automatique…'
  }
};

let current = STRINGS.en;

// choice: 'system' or an ISO code; systemLocale: e.g. app.getLocale()
function setLanguage(choice, systemLocale) {
  const code = choice === 'system' ? String(systemLocale || 'en').slice(0, 2).toLowerCase() : choice;
  current = STRINGS[code] || STRINGS.en;
}

const fmt = (s, ...args) => { let i = 0; return s.replace(/%s/g, () => args[i++]); };

module.exports = {
  get t() { return current; },
  codes: Object.keys(STRINGS),
  LABELS,
  setLanguage,
  fmt
};
