import { closeExitDialog, openExitDialog, quitGame } from './exit-dialog';
import { backToStart, showGameOver } from './game-over';
import type { GameSettings, Player, Scores } from './interfaces/game-settings.interface';

const HIDE_CARDS_DELAY = 1000;
const GAME_OVER_DELAY = 800;

let currentTheme = '';
let currentPlayer: Player = 'blue';
const scores: Scores = { blue: 0, orange: 0 };
let flippedCards: HTMLButtonElement[] = [];
let isLocked = false;

/**
 * Returns a new list with the items in random order (Fisher-Yates shuffle).
 *
 * @param items - List to shuffle. It is not changed.
 */
function shuffle(items: string[]): string[] {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));
        [result[i], result[randomIndex]] = [result[randomIndex], result[i]];
    }
    return result;
}

/**
 * Returns the URLs of all card images of all themes, by file path.
 * Vite replaces import.meta.glob with the image URLs when it builds the page.
 */
function getCardImages(): Record<string, string> {
    return import.meta.glob<string>('./assets/img/themes/*/cards/*.png', {
        eager: true,
        import: 'default',
    });
}

/**
 * Returns the URLs of all card images of a theme.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 */
function getThemeImages(theme: string): string[] {
    const cardImages = getCardImages();
    const images: string[] = [];
    for (const path in cardImages) {
        if (path.includes(`/themes/${theme}/cards/`)) {
            images.push(cardImages[path]);
        }
    }
    return images;
}

/**
 * Returns the shuffled image URLs of all cards on the board, every image twice.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 * @param size - Number of cards on the board (16, 24 or 36).
 */
function createDeck(theme: string, size: number): string[] {
    const motifs = shuffle(getThemeImages(theme)).slice(0, size / 2);
    return shuffle([...motifs, ...motifs]);
}

/**
 * Creates the HTML for a single card.
 *
 * @param imageUrl - URL of the image on the front of the card.
 */
function createCardHtml(imageUrl: string): string {
    return `
        <button type="button" class="card" data-image="${imageUrl}" aria-label="Memory card">
            <span class="card-inner">
                <span class="card-face card-back"></span>
                <span class="card-face card-front"><img src="${imageUrl}" alt=""></span>
            </span>
        </button>
    `;
}

/**
 * Fills the game board with shuffled card pairs.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 * @param size - Number of cards on the board (16, 24 or 36).
 */
function renderBoard(theme: string, size: number): void {
    const gameBoard = document.getElementById('game-board') as HTMLElement;
    gameBoard.dataset.size = String(size);
    gameBoard.innerHTML = createDeck(theme, size).map(createCardHtml).join('');
    addCardListeners();
}

/**
 * Adds a click listener to every card on the board.
 */
function addCardListeners(): void {
    const cards = document.querySelectorAll<HTMLButtonElement>('#game-board .card');
    cards.forEach((card) => {
        card.addEventListener('click', () => flipCard(card));
    });
}

/**
 * Connects the buttons of the header, the exit dialog and the result screen.
 */
function addButtonListeners(): void {
    const exitButton = document.getElementById('exit-button') as HTMLButtonElement;
    const backButton = document.getElementById('back-button') as HTMLButtonElement;
    const quitButton = document.getElementById('quit-button') as HTMLButtonElement;
    const restartButton = document.getElementById('restart-button') as HTMLButtonElement;
    exitButton.addEventListener('click', () => openExitDialog(currentTheme));
    backButton.addEventListener('click', closeExitDialog);
    quitButton.addEventListener('click', quitGame);
    restartButton.addEventListener('click', backToStart);
}

/**
 * Shows the scores and the current player in the header.
 */
function updateHeader(): void {
    const scoreBlue = document.getElementById('score-blue') as HTMLElement;
    const scoreOrange = document.getElementById('score-orange') as HTMLElement;
    const currentPlayerIcon = document.getElementById('current-player-icon') as HTMLElement;
    scoreBlue.textContent = String(scores.blue);
    scoreOrange.textContent = String(scores.orange);
    currentPlayerIcon.className = `player-icon player-icon-${currentPlayer}`;
}

/**
 * Switches to the other player.
 */
function switchPlayer(): void {
    currentPlayer = currentPlayer === 'blue' ? 'orange' : 'blue';
    updateHeader();
}

/**
 * Flips a card and checks for a pair once two cards are open.
 *
 * @param card - Card button that was clicked.
 */
function flipCard(card: HTMLButtonElement): void {
    if (isLocked || card.classList.contains('is-flipped')) {
        return;
    }
    card.classList.add('is-flipped');
    flippedCards.push(card);
    if (flippedCards.length === 2) {
        checkMatch();
    }
}

/**
 * Keeps the two flipped cards if they show the same image, otherwise turns them back.
 */
function checkMatch(): void {
    if (flippedCards[0].dataset.image === flippedCards[1].dataset.image) {
        keepPair();
    } else {
        isLocked = true;
        setTimeout(hideCards, HIDE_CARDS_DELAY);
    }
}

/**
 * Marks the flipped cards as found and gives the current player a point.
 */
function keepPair(): void {
    flippedCards.forEach((card) => card.classList.add('is-matched'));
    flippedCards = [];
    scores[currentPlayer] += 1;
    updateHeader();
    checkGameOver();
}

/**
 * Shows the game over screen once every card on the board is found.
 */
function checkGameOver(): void {
    const openCards = document.querySelectorAll('#game-board .card:not(.is-matched)');
    if (openCards.length === 0) {
        isLocked = true;
        setTimeout(() => showGameOver(currentTheme, scores), GAME_OVER_DELAY);
    }
}

/**
 * Turns the flipped cards back over and lets the other player play.
 */
function hideCards(): void {
    flippedCards.forEach((card) => card.classList.remove('is-flipped'));
    flippedCards = [];
    isLocked = false;
    switchPlayer();
}

/**
 * Reads the settings from the URL, e.g. game.html?theme=gaming&player=blue&size=24.
 */
function readSettingsFromUrl(): GameSettings {
    const params = new URLSearchParams(window.location.search);
    return {
        theme: params.get('theme') as string,
        player: params.get('player') as Player,
        size: Number(params.get('size')),
    };
}

/**
 * Starts the game with the settings from the URL.
 * Called by onload on the body of game.html.
 */
function initGame(): void {
    const settings = readSettingsFromUrl();
    const gameView = document.getElementById('game-view') as HTMLElement;
    currentTheme = settings.theme;
    currentPlayer = settings.player;
    gameView.dataset.theme = settings.theme;
    addButtonListeners();
    renderBoard(settings.theme, settings.size);
    updateHeader();
}

// Module functions are not global, so onload="initGame()" needs this to find the function.
window.initGame = initGame;
