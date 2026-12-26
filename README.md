# Super Tic Tac Toe

[![License: MITNC-1.1](https://img.shields.io/badge/License-MITNC--1.1-red.svg)](https://github.com/the-shop/mitnc/blob/v1.1/LICENSE)

An expanded take on the classic game. Nine tic-tac-toe boards are arranged in a 3×3 meta-board; the position of each move determines which board the opponent must play in next.

## How to play

1. **X goes first** and may click any empty cell on any board.
2. The cell you play determines where your opponent must go next.  
   For example, if you play in the **top-left** cell of a board, your opponent must play in the **top-left** board.
3. **Win a small board** and that square on the meta-board is claimed with your symbol. An overlay appears to show the board is locked.
4. If the targeted board is **already claimed**, the next player may choose any available board.
5. If a small board ends in a **draw**, its cells are reset so it can be replayed. The next move targets a different board if possible.
6. **Win the game** by claiming three meta-board squares in a row (horizontally, vertically, or diagonally).

## Rules summary

| Rule | Detail |
|------|--------|
| Starting player | X |
| Board targeting | Play a cell → opponent must play in the board at that cell's position |
| Claimed board | Show a semi-transparent overlay with the winner's mark; no further moves allowed |
| Draw on a small board | Cells reset; next move goes to a different board if possible |
| Free choice | If the targeted board is claimed/drawn, the player can choose any legal cell |
| Meta-board win | Three claimed squares in a row wins the game |

## Project structure

```
src/
├── main.jsx        Entry point – mounts the React tree
├── index.css       Global reset and base styles (body, #root)
├── App.jsx         Main game component (state, logic, render)
├── App.css         All component styles with animations
└── assets/         Vite boilerplate (removed in production)
```

## Development

```bash
npm install
npm run dev       # starts Vite dev server (default port 5173)
npm run build     # production build → dist/
npm run preview   # preview the production build locally
```

## Design

- **Dark theme** with a subtle radial gradient background.
- **Blue (#4a8cff)** for X, **red (#ff5050)** for O.
- Animations: pop-in on marks, overlay fade-in, pulse glow on the active board.
- Responsive layout works on desktop and mobile.

## Built with

- [React](https://react.dev/) – UI library
- [Vite](https://vite.dev/) – build tool and dev server
