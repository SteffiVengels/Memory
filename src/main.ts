import './styles/main.scss';
import { startGame } from './game';
import { hideGameOver } from './game-over';
import type { Player } from './interfaces/game-settings.interface';

const themePreviews = import.meta.glob<string>('./assets/img/themes/*/*_theme_visual.png', {
    eager: true,
    import: 'default',
});

const homeView = document.getElementById('home-view') as HTMLElement;
const settingsView = document.getElementById('settings-view') as HTMLElement;
const gameView = document.getElementById('game-view') as HTMLElement;

const playButton = document.getElementById('play-button') as HTMLButtonElement;
const startButton = document.getElementById('start-button') as HTMLButtonElement;
const exitButton = document.getElementById('exit-button') as HTMLButtonElement;
const backButton = document.getElementById('back-button') as HTMLButtonElement;
const quitButton = document.getElementById('quit-button') as HTMLButtonElement;
const restartButton = document.getElementById('restart-button') as HTMLButtonElement;

const exitDialog = document.getElementById('exit-dialog') as HTMLDialogElement;

const settingsForm = document.getElementById('settings-form') as HTMLFormElement;
const themePreview = document.getElementById('theme-preview') as HTMLImageElement;
const summaryTheme = document.getElementById('summary-theme') as HTMLElement;
const summaryPlayer = document.getElementById('summary-player') as HTMLElement;
const summarySize = document.getElementById('summary-size') as HTMLElement;

/**
 * Hides the current view and shows the new view.
 */
function switchView(from: HTMLElement, to: HTMLElement): void {
    from.hidden = true;
    to.hidden = false;
}

/**
 * Returns the checked radio button of a group, or null if none is checked.
 */
function getCheckedInput(name: string): HTMLInputElement | null {
    return settingsForm.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
}

/**
 * Returns the value of the checked radio button, or an empty string.
 */
function getCheckedValue(name: string): string {
    const input = getCheckedInput(name);
    if (input === null) {
        return '';
    }
    return input.value;
}

/**
 * Returns the visible label text of the checked radio button, or an empty string.
 */
function getCheckedLabel(name: string): string {
    const input = getCheckedInput(name);
    if (input === null) {
        return '';
    }
    const labelText = input.nextElementSibling as HTMLElement;
    return labelText.textContent ?? '';
}

/**
 * Shows the preview image of a given theme.
 */
function showThemePreview(theme: string): void {
    const path = `./assets/img/themes/${theme}/${theme}_theme_visual.png`;
    themePreview.src = themePreviews[path];
}

/**
 * Shows the preview image of the selected theme.
 */
function updateThemePreview(): void {
    const theme = getCheckedValue('theme');
    if (theme !== '') {
        showThemePreview(theme);
    }
}

/**
 * Shows a theme's preview on hover and restores the selected theme's preview afterwards.
 */
function addThemeHoverPreview(): void {
    const themeInputs = settingsForm.querySelectorAll<HTMLInputElement>('input[name="theme"]');
    themeInputs.forEach((input) => {
        const label = input.parentElement as HTMLElement;
        label.addEventListener('mouseenter', () => showThemePreview(input.value));
        label.addEventListener('mouseleave', updateThemePreview);
    });
}

/**
 * Updates the summary bar and enables the start button when everything is chosen.
 */
function updateSummary(): void {
    const theme = getCheckedLabel('theme');
    const player = getCheckedLabel('player');
    const size = getCheckedValue('size');

    summaryTheme.textContent = theme !== '' ? theme : 'Game theme';
    summaryPlayer.textContent = player !== '' ? `${player} Player` : 'Player';
    summarySize.textContent = size !== '' ? `Board-${size} Cards` : 'Board size';

    startButton.disabled = theme === '' || player === '' || size === '';
}

/**
 * Syncs preview and summary with the current form state.
 */
function updateSettings(): void {
    updateThemePreview();
    updateSummary();
}

/**
 * Reads the settings from the form, starts the game and switches to the game view.
 */
function handleStart(event: SubmitEvent): void {
    event.preventDefault();
    startGame({
        theme: getCheckedValue('theme'),
        player: getCheckedValue('player') as Player,
        size: Number(getCheckedValue('size')),
    });
    switchView(settingsView, gameView);
}

/**
 * Sets the dialog button texts for the current theme and opens the exit dialog.
 */
function openExitDialog(): void {
    const theme = gameView.dataset.theme;

    if (theme === 'gaming') {
        backButton.textContent = 'No, back to game';
        quitButton.textContent = 'Yes, quit game';
    } else if (theme === 'foods') {
        backButton.textContent = 'No, back to game';
        quitButton.textContent = 'Exit game';
    } else {
        backButton.textContent = 'Back to game';
        quitButton.textContent = 'Exit game';
    }
    exitDialog.showModal();
}

/**
 * Closes the exit dialog and leaves the game.
 */
function quitGame(): void {
    exitDialog.close();
    switchView(gameView, settingsView);
}

/**
 * Closes the result screen and goes back to the start view.
 */
function backToStart(): void {
    hideGameOver();
    switchView(gameView, homeView);
}

playButton.addEventListener('click', () => switchView(homeView, settingsView));
exitButton.addEventListener('click', openExitDialog);
backButton.addEventListener('click', () => exitDialog.close());
quitButton.addEventListener('click', quitGame);
restartButton.addEventListener('click', backToStart);
settingsForm.addEventListener('change', updateSettings);
settingsForm.addEventListener('submit', handleStart);

addThemeHoverPreview();
updateSettings();
