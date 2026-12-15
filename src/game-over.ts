import type { Player, Scores } from './interfaces/game-settings.interface';

const RESULT_DELAY = 1200;

/**
 * Returns the URLs of all draw and winner images of all themes, by file path.
 * Vite replaces import.meta.glob with the image URLs when it builds the page.
 */
function getResultImages(): Record<string, string> {
    return import.meta.glob<string>(
        ['./assets/img/themes/*/draw.png', './assets/img/themes/*/winner*.png'],
        {
            eager: true,
            import: 'default',
        },
    );
}

/**
 * Returns the player with more pairs, or null if both have the same score.
 *
 * @param scores - Number of pairs found by each player.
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
 * Returns the URL of a result image of a theme.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 * @param fileName - Image name without ".png", e.g. "draw" or "winner_blue".
 */
function getImage(theme: string, fileName: string): string {
    return getResultImages()[`./assets/img/themes/${theme}/${fileName}.png`];
}

/**
 * Returns the winner image of a theme.
 * Most themes have one image per player, the gaming theme has one image for both.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 * @param winner - Player who won the game.
 */
function getWinnerImage(theme: string, winner: Player): string {
    return getImage(theme, `winner_${winner}`) ?? getImage(theme, 'winner');
}

/**
 * Returns the player name with a capital first letter, e.g. "Blue Player".
 *
 * @param player - Player whose name is returned.
 */
function getPlayerName(player: Player): string {
    return player === 'blue' ? 'Blue Player' : 'Orange Player';
}

/**
 * Returns the text of the restart button for a theme.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 */
function getRestartText(theme: string): string {
    return theme === 'code_vibes' ? 'Back to start' : 'Home';
}

/**
 * Fills the result screen with the draw texts and image.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 */
function fillDrawResult(theme: string): void {
    const resultScreen = document.getElementById('result-screen') as HTMLElement;
    const resultEyebrow = document.getElementById('result-eyebrow') as HTMLElement;
    const resultTitle = document.getElementById('result-title') as HTMLElement;
    const resultImage = document.getElementById('result-image') as HTMLImageElement;
    resultScreen.dataset.result = 'draw';
    resultEyebrow.textContent = "It's a";
    resultTitle.textContent = 'Draw';
    resultImage.src = getImage(theme, 'draw');
}

/**
 * Fills the result screen with the winner's name and image.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 * @param winner - Player who won the game.
 */
function fillWinnerResult(theme: string, winner: Player): void {
    const resultScreen = document.getElementById('result-screen') as HTMLElement;
    const resultEyebrow = document.getElementById('result-eyebrow') as HTMLElement;
    const resultTitle = document.getElementById('result-title') as HTMLElement;
    const resultImage = document.getElementById('result-image') as HTMLImageElement;
    resultScreen.dataset.result = winner;
    resultEyebrow.textContent = 'The winner is';
    resultTitle.textContent = getPlayerName(winner);
    resultImage.src = getWinnerImage(theme, winner);
}

/**
 * Fills the result screen with the winner or the draw and slides it in.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 * @param scores - Final number of pairs of each player.
 */
function showResult(theme: string, scores: Scores): void {
    const restartButton = document.getElementById('restart-button') as HTMLButtonElement;
    const resultScreen = document.getElementById('result-screen') as HTMLElement;
    const winner = getWinner(scores);
    if (winner) {
        fillWinnerResult(theme, winner);
    } else {
        fillDrawResult(theme);
    }
    restartButton.textContent = getRestartText(theme);
    resultScreen.hidden = false;
}

/**
 * Shows the game over screen with the final score and, after a short delay, the result screen.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 * @param scores - Final number of pairs of each player.
 */
export function showGameOver(theme: string, scores: Scores): void {
    const gameOver = document.getElementById('game-over') as HTMLElement;
    const finalScoreBlue = document.getElementById('final-score-blue') as HTMLElement;
    const finalScoreOrange = document.getElementById('final-score-orange') as HTMLElement;
    finalScoreBlue.textContent = String(scores.blue);
    finalScoreOrange.textContent = String(scores.orange);
    gameOver.hidden = false;
    setTimeout(() => showResult(theme, scores), RESULT_DELAY);
}

/**
 * Goes back to the start page.
 */
export function backToStart(): void {
    window.location.href = 'index.html';
}
