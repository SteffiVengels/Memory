import type { Player, Scores } from './interfaces/game-settings.interface';

const resultImages = import.meta.glob<string>(
    ['./assets/img/themes/*/draw.png', './assets/img/themes/*/winner*.png'],
    {
        eager: true,
        import: 'default',
    },
);

const RESULT_DELAY = 1200;

const gameOver = document.getElementById('game-over') as HTMLElement;
const finalScoreBlue = document.getElementById('final-score-blue') as HTMLElement;
const finalScoreOrange = document.getElementById('final-score-orange') as HTMLElement;
const resultScreen = document.getElementById('result-screen') as HTMLElement;
const resultEyebrow = document.getElementById('result-eyebrow') as HTMLElement;
const resultTitle = document.getElementById('result-title') as HTMLElement;
const resultImage = document.getElementById('result-image') as HTMLImageElement;
const restartButton = document.getElementById('restart-button') as HTMLButtonElement;

let resultTimer = 0;

/**
 * Returns the player with more pairs, or null if both have the same score.
 */
function getWinner(scores: Scores): Player | null {
    if (scores.blue > scores.orange) {
        return 'blue';
    }
    if (scores.orange > scores.blue) {
        return 'orange';
    }
    return null;
}

/**
 * Returns the URL of a result image of a theme, or an empty string if it does not exist.
 */
function getImage(theme: string, fileName: string): string {
    const path = `./assets/img/themes/${theme}/${fileName}.png`;
    return resultImages[path] ?? '';
}

/**
 * Returns the winner image of a theme. Falls back to the shared winner image.
 */
function getWinnerImage(theme: string, winner: Player): string {
    const playerImage = getImage(theme, `winner_${winner}`);
    if (playerImage !== '') {
        return playerImage;
    }
    return getImage(theme, 'winner');
}

/**
 * Returns the player name with a capital first letter, e.g. "Blue Player".
 */
function getPlayerName(player: Player): string {
    if (player === 'blue') {
        return 'Blue Player';
    }
    return 'Orange Player';
}

/**
 * Returns the text of the restart button for a theme.
 */
function getRestartText(theme: string): string {
    if (theme === 'gaming' || theme === 'da_projects' || theme === 'foods') {
        return 'Home';
    }
    return 'Back to start';
}

/**
 * Fills the result screen with the draw texts and image.
 */
function fillDrawResult(theme: string): void {
    resultScreen.dataset.result = 'draw';
    resultEyebrow.textContent = "It's a";
    resultTitle.textContent = 'Draw';
    resultImage.src = getImage(theme, 'draw');
}

/**
 * Fills the result screen with the winner's name and image.
 */
function fillWinnerResult(theme: string, winner: Player): void {
    resultScreen.dataset.result = winner;
    resultEyebrow.textContent = 'The winner is';
    resultTitle.textContent = getPlayerName(winner);
    resultImage.src = getWinnerImage(theme, winner);
}

/**
 * Fills the result screen with the winner or the draw and slides it in.
 */
function showResult(theme: string, scores: Scores): void {
    const winner = getWinner(scores);
    if (winner === null) {
        fillDrawResult(theme);
    } else {
        fillWinnerResult(theme, winner);
    }
    restartButton.textContent = getRestartText(theme);
    resultScreen.hidden = false;
}

/**
 * Shows the game over screen and, after a short delay, the result screen.
 */
export function showGameOver(theme: string, scores: Scores): void {
    finalScoreBlue.textContent = String(scores.blue);
    finalScoreOrange.textContent = String(scores.orange);
    resultScreen.hidden = true;
    gameOver.hidden = false;

    resultTimer = setTimeout(() => showResult(theme, scores), RESULT_DELAY);
}

/**
 * Hides the game over and result screens and stops a pending result.
 */
export function hideGameOver(): void {
    clearTimeout(resultTimer);
    gameOver.hidden = true;
    resultScreen.hidden = true;
}
