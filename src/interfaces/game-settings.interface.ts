export type Player = 'blue' | 'orange';

export interface GameSettings {
    /** Folder name of the chosen theme, e.g. "code_vibes". */
    theme: string;
    /** Player who starts the game. */
    player: Player;
    /** Number of cards on the board (16, 24 or 36). */
    size: number;
}

export interface Scores {
    /** Number of pairs found by the blue player. */
    blue: number;
    /** Number of pairs found by the orange player. */
    orange: number;
}
