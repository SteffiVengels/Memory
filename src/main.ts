import './styles/main.scss';

/** homeView = Section der Startseite aus dem HTML, Start: sichtbar */
const homeView = document.getElementById('home-view') as HTMLElement;
/** settingsView = Section der Settings-Seite aus dem HTML, Start: versteckt */
const settingsView = document.getElementById('settings-view') as HTMLElement;
/** playButton = Play-Button auf der Startseite */
const playButton = document.getElementById('play-button') as HTMLButtonElement;

/**
 * Blendet die aktuelle Ansicht aus und die neue Ansicht ein.
 * Hides the current view and shows the new view.
 */
function switchView(from: HTMLElement, to: HTMLElement): void {
    /** from.hidden = wahr → alte Ansicht verschwinden lassen */
    from.hidden = true;
    /** to.hidden = falsch → neue Ansicht anzeigen */
    to.hidden = false;
}

/** wenn (playButton geklickt) dann wechsle von Home zu Settings */
playButton.addEventListener('click', () => switchView(homeView, settingsView));
