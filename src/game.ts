import { hideGameOver, showGameOver } from './game-over';
import type { GameSettings, Player, Scores } from './interfaces/game-settings.interface';

const cardImages = import.meta.glob<string>('./assets/img/themes/*/cards/*.png', {
    eager: true,
    import: 'default',
});

const gameView = document.getElementById('game-view') as HTMLElement;
const gameBoard = document.getElementById('game-board') as HTMLElement;
const scoreBlue = document.getElementById('score-blue') as HTMLElement;
const scoreOrange = document.getElementById('score-orange') as HTMLElement;
const currentPlayerIcon = document.getElementById('current-player-icon') as HTMLElement;

const HIDE_CARDS_DELAY = 1000;
const GAME_OVER_DELAY = 800;

let currentTheme = '';
let currentPlayer: Player = 'blue';
let scores: Scores = { blue: 0, orange: 0 };
let flippedCards: HTMLButtonElement[] = [];
let isLocked = false;
let hideCardsTimer = 0;
let gameOverTimer = 0;

/**
 * Returns a new list with the items in random order (Fisher-Yates shuffle).
 */
function shuffle(items: string[]): string[] {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));
        const temp = result[i];
        result[i] = result[randomIndex];
        result[randomIndex] = temp;
    }
    return result;
}

/**
 * Returns the URLs of all card images of a theme.
 */
function getThemeImages(theme: string): string[] {
    const images: string[] = [];
    for (const path in cardImages) {
        if (path.includes(`/themes/${theme}/cards/`)) {
            images.push(cardImages[path]);
        }
    }
    return images;
}

/**
 * Returns the number of grid columns for a board size.
 */
function getColumns(size: number): number {
    if (size === 16) {
        return 4;
    }
    return 6;
}

/**
 * Creates the HTML for a single card.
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
 * Builds the game board with shuffled card pairs.
 */
function renderBoard(theme: string, size: number): void {
    const pairCount = size / 2;
    const motifs = shuffle(getThemeImages(theme)).slice(0, pairCount);
    const deck = shuffle([...motifs, ...motifs]);

    let html = '';
    for (const imageUrl of deck) {
        html += createCardHtml(imageUrl);
    }

    gameBoard.style.setProperty('--columns', String(getColumns(size)));
    gameBoard.innerHTML = html;
    addCardListeners();
}

/**
 * Adds a click listener to every card on the board.
 */
function addCardListeners(): void {
    const cards = gameBoard.querySelectorAll<HTMLButtonElement>('.card');
    cards.forEach((card) => {
        card.addEventListener('click', () => flipCard(card));
    });
}

/**
 * Shows the scores and the current player in the header.
 */
function updateHeader(): void {
    scoreBlue.textContent = String(scores.blue);
    scoreOrange.textContent = String(scores.orange);
    currentPlayerIcon.className = `player-icon player-icon-${currentPlayer}`;
}

/**
 * Switches to the other player.
 */
function switchPlayer(): void {
    if (currentPlayer === 'blue') {
        currentPlayer = 'orange';
    } else {
        currentPlayer = 'blue';
    }
    updateHeader();
}

/**
 * Flips a card and checks for a pair once two cards are open.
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
 * Checks whether the two flipped cards show the same image.
 */
function checkMatch(): void {
    const firstCard = flippedCards[0];
    const secondCard = flippedCards[1];

    if (firstCard.dataset.image === secondCard.dataset.image) {
        keepPair();
    } else {
        isLocked = true;
        hideCardsTimer = setTimeout(hideCards, HIDE_CARDS_DELAY);
    }
}

/**
 * Marks the flipped cards as found and gives the current player a point.
 */
function keepPair(): void {
    for (const card of flippedCards) {
        card.classList.add('is-matched');
    }
    scores[currentPlayer] += 1;
    flippedCards = [];
    updateHeader();

    if (allPairsFound()) {
        isLocked = true;
        gameOverTimer = setTimeout(() => showGameOver(currentTheme, scores), GAME_OVER_DELAY);
    }
}

/**
 * Returns true when every card on the board is part of a found pair.
 */
function allPairsFound(): boolean {
    const openCards = gameBoard.querySelectorAll('.card:not(.is-matched)');
    return openCards.length === 0;
}

/**
 * Turns the flipped cards back over and lets the other player play.
 */
function hideCards(): void {
    for (const card of flippedCards) {
        card.classList.remove('is-flipped');
    }
    flippedCards = [];
    isLocked = false;
    switchPlayer();
}

/**
 * Starts a new game with the chosen settings.
 */
export function startGame(settings: GameSettings): void {
    clearTimeout(hideCardsTimer);
    clearTimeout(gameOverTimer);
    hideGameOver();
    currentTheme = settings.theme;
    gameView.dataset.theme = settings.theme;
    currentPlayer = settings.player;
    scores = { blue: 0, orange: 0 };
    flippedCards = [];
    isLocked = false;
    renderBoard(settings.theme, settings.size);
    updateHeader();
}
