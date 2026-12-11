import './styles/main.scss';
import { startGame, type Player } from './game';

/** themePreviews = alle Theme-Vorschaubilder, Schlüssel = Dateipfad, Wert = fertige URL von Vite */
const themePreviews = import.meta.glob<string>('./assets/img/themes/*/*_theme_visual.png', {
    eager: true,
    import: 'default',
});

/** homeView = Section der Startseite aus dem HTML, Start: sichtbar */
const homeView = document.getElementById('home-view') as HTMLElement;
/** settingsView = Section der Settings-Seite aus dem HTML, Start: versteckt */
const settingsView = document.getElementById('settings-view') as HTMLElement;
/** playButton = Play-Button auf der Startseite */
const playButton = document.getElementById('play-button') as HTMLButtonElement;

/** settingsForm = Formular mit allen Radio-Buttons der Settings-Seite */
const settingsForm = document.getElementById('settings-form') as HTMLFormElement;
/** themePreview = Vorschaubild rechts, Start: Code-Vibes-Bild */
const themePreview = document.getElementById('theme-preview') as HTMLImageElement;
/** summaryTheme = Text unten für das gewählte Theme, Start: "Game theme" */
const summaryTheme = document.getElementById('summary-theme') as HTMLElement;
/** summaryPlayer = Text unten für den gewählten Spieler, Start: "Player" */
const summaryPlayer = document.getElementById('summary-player') as HTMLElement;
/** summarySize = Text unten für die gewählte Spielfeldgröße, Start: "Board size" */
const summarySize = document.getElementById('summary-size') as HTMLElement;
/** startButton = Start-Button unten rechts, Start: deaktiviert */
const startButton = document.getElementById('start-button') as HTMLButtonElement;

/** gameView = Section der Spielseite aus dem HTML, Start: versteckt */
const gameView = document.getElementById('game-view') as HTMLElement;
/** exitButton = "Exit game"-Button oben rechts im Spiel */
const exitButton = document.getElementById('exit-button') as HTMLButtonElement;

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

/**
 * Gibt den angezeigten Text des ausgewählten Radio-Buttons einer Gruppe zurück.
 * Returns the visible label text of the checked radio button in a group.
 */
function getCheckedLabel(name: string): string | null {
    /** checked = Radio-Button der Gruppe "name", der ausgewählt ist, sonst null */
    const checked = settingsForm.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
    /** wenn (nichts ausgewählt) dann gib null zurück */
    if (!checked) return null;
    /** gib Text des <span> direkt nach dem Radio-Button zurück, sonst null */
    return checked.nextElementSibling?.textContent ?? null;
}

/**
 * Zeigt das Vorschaubild eines bestimmten Themes an.
 * Shows the preview image of a given theme.
 */
function showThemePreview(theme: string): void {
    /** path = Schlüssel des passenden Bildes in themePreviews */
    const path = `./assets/img/themes/${theme}/${theme}_theme_visual.png`;
    /** themePreview.src = URL des passenden Bildes */
    themePreview.src = themePreviews[path];
}

/**
 * Wechselt das Vorschaubild passend zum ausgewählten Theme.
 * Swaps the preview image to match the selected theme.
 */
function updateThemePreview(): void {
    /** theme = value des ausgewählten Theme-Radio-Buttons, z. B. "gaming" */
    const theme = new FormData(settingsForm).get('theme');
    /** wenn (kein Theme ausgewählt) dann beende Funktion */
    if (!theme) return;
    /** Vorschau des ausgewählten Themes anzeigen */
    showThemePreview(theme.toString());
}

/**
 * Zeigt beim Hover über ein Theme dessen Vorschau und danach wieder die des ausgewählten Themes.
 * Shows a theme's preview on hover and restores the selected theme's preview afterwards.
 */
function addThemeHoverPreview(): void {
    /** themeInputs = alle Radio-Buttons der Gruppe "theme" */
    const themeInputs = settingsForm.querySelectorAll<HTMLInputElement>('input[name="theme"]');
    /** für jeden Theme-Radio-Button */
    themeInputs.forEach((input) => {
        /** label = umschließendes <label>, also die ganze Zeile mit Kreis und Text */
        const label = input.closest('label');
        /** wenn (kein Label gefunden) dann überspringe diesen Button */
        if (!label) return;
        /** wenn (Maus fährt auf die Zeile) dann zeige Vorschau dieses Themes */
        label.addEventListener('mouseenter', () => showThemePreview(input.value));
        /** wenn (Maus verlässt die Zeile) dann zeige wieder Vorschau des ausgewählten Themes */
        label.addEventListener('mouseleave', updateThemePreview);
    });
}

/**
 * Aktualisiert die Zusammenfassung unten und schaltet den Start-Button frei.
 * Updates the summary bar and enables the start button.
 */
function updateSummary(): void {
    /** themeLabel = Text des gewählten Themes, sonst null */
    const themeLabel = getCheckedLabel('theme');
    /** playerLabel = Text des gewählten Spielers, sonst null */
    const playerLabel = getCheckedLabel('player');
    /** size = value der gewählten Größe, z. B. "16", sonst null */
    const size = new FormData(settingsForm).get('size');

    /** summaryTheme-Text = gewähltes Theme oder Platzhalter "Game theme" */
    summaryTheme.textContent = themeLabel ?? 'Game theme';
    /** summaryPlayer-Text = wenn (Spieler gewählt) dann "Blue Player", sonst Platzhalter "Player" */
    summaryPlayer.textContent = playerLabel ? `${playerLabel} Player` : 'Player';
    /** summarySize-Text = wenn (Größe gewählt) dann "Board-16 Cards", sonst Platzhalter "Board size" */
    summarySize.textContent = size ? `Board-${size} Cards` : 'Board size';

    /** startButton deaktiviert, wenn (mindestens eine Gruppe nicht ausgewählt) */
    startButton.disabled = !themeLabel || !playerLabel || !size;
}

/**
 * Bringt Vorschau und Zusammenfassung auf den aktuellen Stand des Formulars.
 * Syncs preview and summary with the current form state.
 */
function updateSettings(): void {
    /** Vorschaubild passend zum Theme setzen */
    updateThemePreview();
    /** Zusammenfassung und Start-Button aktualisieren */
    updateSummary();
}

/**
 * Liest die Einstellungen aus dem Formular, startet das Spiel und wechselt zur Spielseite.
 * Reads the settings from the form, starts the game and switches to the game view.
 */
function handleStart(event: SubmitEvent): void {
    /** Neuladen der Seite durch das Formular verhindern */
    event.preventDefault();
    /** formData = alle ausgewählten Werte des Formulars */
    const formData = new FormData(settingsForm);
    /** Spiel mit Theme, Spieler und Größe aus dem Formular starten */
    startGame({
        theme: String(formData.get('theme')),
        player: String(formData.get('player')) as Player,
        size: Number(formData.get('size')),
    });
    /** von Settings zur Spielseite wechseln */
    switchView(settingsView, gameView);
}

/** wenn (playButton geklickt) dann wechsle von Home zu Settings */
playButton.addEventListener('click', () => switchView(homeView, settingsView));

/** wenn (irgendein Radio-Button im Formular geändert) dann aktualisiere Vorschau und Zusammenfassung */
settingsForm.addEventListener('change', updateSettings);

/** wenn (Formular abgeschickt, also Start geklickt) dann verhindere Neuladen der Seite */
settingsForm.addEventListener('submit', handleStart);

/** wenn (Exit game geklickt) dann zurück zu den Settings */
exitButton.addEventListener('click', () => switchView(gameView, settingsView));

/** Hover-Vorschau für alle Theme-Zeilen aktivieren */
addThemeHoverPreview();

/** beim Laden einmal Vorschau und Zusammenfassung setzen */
updateSettings();
