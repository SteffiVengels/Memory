export type Player = 'blue' | 'orange';

export interface GameSettings {
    theme: string;
    player: Player;
    size: number;
}
