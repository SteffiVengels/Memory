/** Player = einer der beiden Spieler, entweder "blue" oder "orange" */
export type Player = 'blue' | 'orange';

/** GameSettings = alles, was aus der Settings-Seite ins Spiel übergeben wird */
export interface GameSettings {
    /** theme = Theme-ID, z. B. "code_vibes" */
    theme: string;
    /** player = Spieler, der anfängt */
    player: Player;
    /** size = Anzahl der Karten, 16, 24 oder 36 */
    size: number;
}

/** cardImages = alle Kartenbilder aller Themes, Schlüssel = Dateipfad, Wert = fertige URL von Vite */
const cardImages = import.meta.glob<string>('./assets/img/themes/*/cards/*.png', {
    eager: true,
    import: 'default',
});

/** gameView = Section der Spielseite aus dem HTML */
const gameView = document.getElementById('game-view') as HTMLElement;
/** gameBoard = Container, in den die Karten geschrieben werden */
const gameBoard = document.getElementById('game-board') as HTMLElement;
/** scoreBlue = Punktzahl von Blau in der Kopfzeile */
const scoreBlue = document.getElementById('score-blue') as HTMLElement;
/** scoreOrange = Punktzahl von Orange in der Kopfzeile */
const scoreOrange = document.getElementById('score-orange') as HTMLElement;
/** currentPlayerIcon = Figur hinter "Current player:" */
const currentPlayerIcon = document.getElementById('current-player-icon') as HTMLElement;

/** currentPlayer = Spieler, der gerade dran ist, Start: "blue" */
let currentPlayer: Player = 'blue';
/** scores = Punkte beider Spieler, Start: beide 0 */
let scores: Record<Player, number> = { blue: 0, orange: 0 };
/** flippedCards = Karten, die in diesem Zug aufgedeckt wurden, Start: leer */
let flippedCards: HTMLButtonElement[] = [];
/** isLocked = wahr, solange zwei falsche Karten gezeigt werden, Start: falsch */
let isLocked = false;

/**
 * Mischt eine Liste zufällig (Fisher-Yates) und gibt eine neue Liste zurück.
 * Shuffles a list randomly (Fisher-Yates) and returns a new list.
 */
function shuffle<T>(items: T[]): T[] {
    /** result = Kopie der Liste, damit das Original unverändert bleibt */
    const result = [...items];
    /** für jede Position von hinten nach vorne */
    for (let i = result.length - 1; i > 0; i--) {
        /** j = zufällige Position zwischen 0 und i */
        const j = Math.floor(Math.random() * (i + 1));
        /** tausche Element an Position i mit Element an Position j */
        [result[i], result[j]] = [result[j], result[i]];
    }
    /** gib gemischte Liste zurück */
    return result;
}

/**
 * Gibt die URLs aller Kartenbilder eines Themes zurück.
 * Returns the URLs of all card images of a theme.
 */
function getThemeImages(theme: string): string[] {
    /** behalte nur Einträge, deren Pfad im cards-Ordner des Themes liegt, und nimm davon die URL */
    return Object.entries(cardImages)
        .filter(([path]) => path.includes(`/themes/${theme}/cards/`))
        .map(([, url]) => url);
}

/**
 * Gibt die Anzahl der Spalten für eine Spielfeldgröße zurück.
 * Returns the number of grid columns for a board size.
 */
function getColumns(size: number): number {
    /** wenn (16 Karten) dann 4 Spalten, sonst 6 Spalten */
    return size === 16 ? 4 : 6;
}

/**
 * Erstellt das HTML für eine einzelne Karte.
 * Creates the HTML for a single card.
 */
function createCardHtml(imageUrl: string): string {
    /** Karte = Button mit Rückseite und Vorderseite, data-image merkt sich das Motiv */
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
 * Erzeugt das Spielfeld mit gemischten Kartenpaaren.
 * Builds the game board with shuffled card pairs.
 */
function renderBoard(theme: string, size: number): void {
    /** motifs = so viele zufällige Motive des Themes, wie Paare gebraucht werden */
    const motifs = shuffle(getThemeImages(theme)).slice(0, size / 2);
    /** deck = jedes Motiv doppelt, danach gemischt */
    const deck = shuffle([...motifs, ...motifs]);
    /** CSS-Variable --columns = Spaltenzahl für das Grid */
    gameBoard.style.setProperty('--columns', getColumns(size).toString());
    /** gameBoard-Inhalt = HTML aller Karten hintereinander */
    gameBoard.innerHTML = deck.map(createCardHtml).join('');
}

/**
 * Zeigt Punktestand und aktuellen Spieler in der Kopfzeile an.
 * Shows the scores and the current player in the header.
 */
function updateHeader(): void {
    /** Text Blau = Punkte von Blau */
    scoreBlue.textContent = scores.blue.toString();
    /** Text Orange = Punkte von Orange */
    scoreOrange.textContent = scores.orange.toString();
    /** Figur = Klasse passend zum aktuellen Spieler */
    currentPlayerIcon.className = `player-icon player-icon-${currentPlayer}`;
}

/**
 * Wechselt zum anderen Spieler.
 * Switches to the other player.
 */
function switchPlayer(): void {
    /** wenn (Blau dran) dann Orange, sonst Blau */
    currentPlayer = currentPlayer === 'blue' ? 'orange' : 'blue';
    /** Kopfzeile aktualisieren */
    updateHeader();
}

/**
 * Prüft, ob die zwei aufgedeckten Karten ein Paar sind.
 * Checks whether the two flipped cards are a pair.
 */
function checkMatch(): void {
    /** first, second = die beiden aufgedeckten Karten */
    const [first, second] = flippedCards;
    /** wenn (beide Karten haben dasselbe Motiv) */
    if (first.dataset.image === second.dataset.image) {
        /** beide Karten als gefunden markieren */
        first.classList.add('is-matched');
        second.classList.add('is-matched');
        /** aktueller Spieler bekommt einen Punkt */
        scores[currentPlayer]++;
        /** Liste der aufgedeckten Karten leeren, Spieler bleibt dran */
        flippedCards = [];
        /** Kopfzeile aktualisieren */
        updateHeader();
        /** beende Funktion */
        return;
    }
    /** sonst: Spielfeld sperren, damit keine dritte Karte aufgedeckt wird */
    isLocked = true;
    /** nach 1 Sekunde */
    setTimeout(() => {
        /** beide Karten wieder umdrehen */
        first.classList.remove('is-flipped');
        second.classList.remove('is-flipped');
        /** Liste leeren und Sperre aufheben */
        flippedCards = [];
        isLocked = false;
        /** anderer Spieler ist dran */
        switchPlayer();
    }, 1000);
}

/**
 * Deckt eine angeklickte Karte auf und prüft nach der zweiten Karte auf ein Paar.
 * Flips a clicked card and checks for a pair after the second card.
 */
function handleCardClick(event: MouseEvent): void {
    /** card = angeklickte Karte, auch wenn auf ein Kind-Element geklickt wurde */
    const card = (event.target as HTMLElement).closest<HTMLButtonElement>('.card');
    /** wenn (keine Karte oder gesperrt oder Karte schon offen) dann beende Funktion */
    if (!card || isLocked || card.classList.contains('is-flipped')) return;
    /** Karte aufdecken */
    card.classList.add('is-flipped');
    /** Karte zur Liste der aufgedeckten Karten hinzufügen */
    flippedCards.push(card);
    /** wenn (zwei Karten aufgedeckt) dann auf Paar prüfen */
    if (flippedCards.length === 2) checkMatch();
}

/**
 * Startet ein neues Spiel mit den gewählten Einstellungen.
 * Starts a new game with the chosen settings.
 */
export function startGame(settings: GameSettings): void {
    /** gameView bekommt data-theme = gewähltes Theme, damit die Theme-Farben greifen */
    gameView.dataset.theme = settings.theme;
    /** Startspieler = gewählter Spieler */
    currentPlayer = settings.player;
    /** Punkte zurücksetzen */
    scores = { blue: 0, orange: 0 };
    /** aufgedeckte Karten und Sperre zurücksetzen */
    flippedCards = [];
    isLocked = false;
    /** Spielfeld erzeugen */
    renderBoard(settings.theme, settings.size);
    /** Kopfzeile aktualisieren */
    updateHeader();
}

/** wenn (irgendwo im Spielfeld geklickt) dann behandle Klick auf Karte */
gameBoard.addEventListener('click', handleCardClick);
