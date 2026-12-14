import './styles/main.scss';
import { closeExitDialog, openExitDialog } from './exit-dialog';
import { startGame } from './game';
import { hideGameOver } from './game-over';
import { initSettings, readSettings } from './settings';

const homeView = document.getElementById('home-view') as HTMLElement;
const settingsView = document.getElementById('settings-view') as HTMLElement;
const gameView = document.getElementById('game-view') as HTMLElement;

const settingsForm = document.getElementById('settings-form') as HTMLFormElement;
const playButton = document.getElementById('play-button') as HTMLButtonElement;
const exitButton = document.getElementById('exit-button') as HTMLButtonElement;
const quitButton = document.getElementById('quit-button') as HTMLButtonElement;
const restartButton = document.getElementById('restart-button') as HTMLButtonElement;

/**
 * Hides the current view and shows the new view.
 */
function switchView(from: HTMLElement, to: HTMLElement): void {
    from.hidden = true;
    to.hidden = false;
}

/**
 * Starts the game with the chosen settings and switches to the game view.
 */
function handleStart(event: SubmitEvent): void {
    event.preventDefault();
    startGame(readSettings());
    switchView(settingsView, gameView);
}

/**
 * Closes the exit dialog and goes back to the settings view.
 */
function quitGame(): void {
    closeExitDialog();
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
settingsForm.addEventListener('submit', handleStart);
exitButton.addEventListener('click', openExitDialog);
quitButton.addEventListener('click', quitGame);
restartButton.addEventListener('click', backToStart);

initSettings();
