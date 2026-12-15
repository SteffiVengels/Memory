# Memory

A classic memory card game for two players, built with TypeScript, SCSS and Vite.

## Features

- Two players (blue and orange) take turns flipping cards
- Four themes: Code vibes, Gaming, DA Projects and Foods
- Three board sizes: 16, 24 or 36 cards
- Score display and game over screen with the winner
- Exit dialog to leave a running game
- Responsive layout for desktop and mobile

## How to play

1. Choose a theme, the starting player and the board size.
2. Click **Start**.
3. Flip two cards per turn. If they match, you get a point and play again.
   If not, it is the other player's turn.
4. When all pairs are found, the player with the most pairs wins.

## Getting started

You need [Node.js](https://nodejs.org/) installed.

```bash
git clone https://github.com/SteffiVengels/Memory.git
cd Memory
npm install
npm run dev
```

Then open the URL shown in the terminal (usually `http://localhost:5173`).

## Scripts

| Command           | Description                         |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start the development server        |
| `npm run build`   | Type-check and build for production |
| `npm run preview` | Preview the production build        |

## Tech stack

- TypeScript
- SCSS
- Vite

## Project structure

This is a multi-page application. Every page has its own HTML file:

```
index.html        # Start page
settings.html     # Settings page
game.html         # Game page (incl. exit dialog and game over screen)
src/
├── assets/       # Fonts and theme images
├── interfaces/   # TypeScript types
├── styles/       # SCSS (abstract, base, components, pages, themes)
├── settings.ts   # Script of the settings page
├── game.ts       # Script of the game page (game logic)
├── game-over.ts  # Game over screen
└── exit-dialog.ts
```

The settings are passed to the game page in the URL,
e.g. `game.html?theme=gaming&player=blue&size=24`.
