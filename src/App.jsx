/**
 * Super Tic Tac Toe — main game component.
 *
 * Game rules:
 * - 9 smaller tic-tac-toe boards are arranged in a 3x3 meta-board.
 * - X starts by picking any cell on any board.
 * - The cell's position determines which board the opponent must play in next.
 *   e.g. playing in the top-left cell sends the opponent to the top-left board.
 * - Winning a small board claims that square on the meta-board.
 * - If a small board ends in a draw, its cells are reset and play continues.
 * - If the target board is already claimed, the next player may choose freely.
 * - First to win three meta-board squares in a row wins the game.
 */

import { useState } from 'react'
import './App.css'

/* ── Constants ─────────────────────────────────────────── */

const EMPTY = ''
const X = 'X'
const O = 'O'

/* ── Winning line definitions ──────────────────────────── */

/** All 8 lines that constitute a win in 3x3 tic-tac-toe. */
const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6]             // diagonals
]

/* ── Component ─────────────────────────────────────────── */

function App() {
  /*
   * gameState – Array of 9 boards, each containing:
   *   cells:  string[] (9 cells, EMPTY / 'X' / 'O')
   *   winner: string|null  (null / 'X' / 'O')
   */
  const [gameState, setGameState] = useState(
    Array(9).fill().map(() => ({
      cells: Array(9).fill(EMPTY),
      winner: null
    }))
  )

  const [currentPlayer, setCurrentPlayer] = useState(X)
  const [activeBoard, setActiveBoard] = useState(null)  // null = free choice
  const [gameStatus, setGameStatus] = useState('playing') // 'playing' | 'won' | 'draw'
  const [message, setMessage] = useState(`${X}'s turn`)

  /* ── Win detection ─────────────────────────────────── */

  /**
   * Returns the winner ('X' or 'O') for the given 9-cell array,
   * 'draw' if every cell is filled with no winner, or null if
   * the game is still in progress.
   */
  const getWinner = (cells) => {
    for (const [a, b, c] of WIN_LINES) {
      if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
        return cells[a]
      }
    }
    if (cells.every(cell => cell !== EMPTY)) return 'draw'
    return null
  }

  /**
   * Checks the meta-board (one cell per small-board winner)
   * for a three-in-a-row.
   */
  const checkMainWinner = (state) => {
    const mainBoard = state.map(board => board.winner)
    const claimedCount = mainBoard.filter(w => w !== null).length
    if (claimedCount < 3) return null

    for (const [a, b, c] of WIN_LINES) {
      if (mainBoard[a] && mainBoard[a] === mainBoard[b] && mainBoard[a] === mainBoard[c]) {
        return mainBoard[a]
      }
    }

    if (claimedCount === 9) return 'draw'
    return null
  }

  /* ── Game logic ──────────────────────────────────────── */

  /**
   * Handles a click on a cell.
   *
   * 1. Validates the move (board not won, cell empty, correct board active).
   * 2. Places the mark and checks for a win or draw on that board.
   * 3. If the board was won, its winner is recorded (disabling further play).
   * 4. If the board was a draw, its cells are reset to allow replay.
   * 5. Determines the next board based on the clicked cell's index.
   * 6. If the target board is claimed, the next player gets free choice.
   * 7. Checks for a meta-board win.
   */
  const handleCellClick = (boardIndex, cellIndex) => {
    if (gameStatus !== 'playing') return

    const board = gameState[boardIndex]
    if (board.winner || board.cells[cellIndex] !== EMPTY) return
    if (activeBoard !== null && activeBoard !== boardIndex) return

    /* Deep-clone the state so React detects the change */
    const newGameState = gameState.map(state => ({ ...state, cells: [...state.cells] }))
    newGameState[boardIndex].cells[cellIndex] = currentPlayer

    const winner = getWinner(newGameState[boardIndex].cells)
    const isDraw = winner === 'draw'

    if (winner && winner !== 'draw') {
      newGameState[boardIndex].winner = currentPlayer
    } else if (isDraw) {
      /* Reset the board so it becomes playable again */
      newGameState[boardIndex].cells = Array(9).fill(EMPTY)
    }

    setGameState(newGameState)

    /* Check for a meta-game winner before advancing */
    const mainWinner = checkMainWinner(newGameState)
    if (mainWinner) {
      if (mainWinner === 'draw') {
        setGameStatus('draw')
        setMessage("It's a draw!")
      } else {
        setGameStatus('won')
        setMessage(`${mainWinner} wins the game!`)
      }
      return
    }

    /* Determine which board the next player must use */
    const nextPlayer = currentPlayer === X ? O : X
    const nextBoard = cellIndex
    const nextBoardState = newGameState[nextBoard]

    if (nextBoardState.winner) {
      /* Target board is already claimed → free choice */
      setActiveBoard(null)
      setMessage(`${nextPlayer}'s turn - Choose any available board`)
    } else if (isDraw && nextBoard === boardIndex) {
      /* Board just drew and would target itself → free choice */
      setActiveBoard(null)
      setMessage(`${nextPlayer}'s turn - Choose any available board`)
    } else {
      setActiveBoard(nextBoard)
      setMessage(`${nextPlayer}'s turn - Must play in board ${nextBoard + 1}`)
    }

    setCurrentPlayer(nextPlayer)
  }

  /* ── Actions ─────────────────────────────────────────── */

  /** Resets every board and returns to the starting state. */
  const resetGame = () => {
    setGameState(Array(9).fill().map(() => ({
      cells: Array(9).fill(EMPTY),
      winner: null
    })))
    setCurrentPlayer(X)
    setActiveBoard(null)
    setGameStatus('playing')
    setMessage(`${X}'s turn`)
  }

  /* ── Helpers ─────────────────────────────────────────── */

  /** True when `boardIndex` is the currently active board (or free choice). */
  const isBoardActive = (boardIndex) => {
    return activeBoard === null || activeBoard === boardIndex
  }

  /**
   * Renders a semi-transparent overlay on boards that have been won,
   * showing the winner's mark.  The overlay is non-interactive so it
   * doesn't block clicks on disabled-but-reset draw boards.
   */
  const getBoardOverlay = (boardIndex) => {
    const board = gameState[boardIndex]
    if (board.winner) {
      const overlayClass = board.winner === X ? 'x-overlay' : 'o-overlay'
      const markClass = board.winner === X ? 'x-winner' : 'o-winner'
      return (
        <div className={`board-overlay winner-overlay ${overlayClass}`}>
          <div className={`winner-mark ${markClass}`}>
            {board.winner}
          </div>
        </div>
      )
    }
    return null
  }

  /**
   * Wraps X and O text in coloured spans so the status bar
   * shows them in blue / red.
   */
  const formatMessage = (msg) => {
    return msg
      .replace(/\bX\b/g, '<span class="status-x">X</span>')
      .replace(/\bO\b/g, '<span class="status-o">O</span>')
  }

  /* ── Render ──────────────────────────────────────────── */

  return (
    <div className="app">
      <div className="game-container">
        <h1>Super Tic Tac Toe</h1>

        {/* Status bar — includes coloured X / O spans */}
        <div
          className="game-status"
          dangerouslySetInnerHTML={{ __html: formatMessage(message) }}
        />

        {/* 3×3 grid of small boards */}
        <div className="unified-board">
          {gameState.map((board, boardIndex) => (
            <div
              key={`board-${boardIndex}`}
              className={`board-wrapper ${isBoardActive(boardIndex) ? 'active' : 'inactive'}`}
            >
              <div className="board-label">Board {boardIndex + 1}</div>

              {/* 3×3 grid of cells inside each small board */}
              <div className={`board ${board.winner ? 'claimed' : ''}`}>
                {board.cells.map((cell, cellIndex) => (
                  <button
                    key={`cell-${boardIndex}-${cellIndex}`}
                    className={`cell ${cell === X ? 'x-cell' : cell === O ? 'o-cell' : ''}`}
                    onClick={() => handleCellClick(boardIndex, cellIndex)}
                    disabled={
                      !isBoardActive(boardIndex) ||
                      gameStatus !== 'playing' ||
                      board.winner ||
                      cell !== EMPTY
                    }
                  >
                    {cell}
                  </button>
                ))}
              </div>

              {getBoardOverlay(boardIndex)}
            </div>
          ))}
        </div>

        <button className="reset-button" onClick={resetGame}>
          Reset Game
        </button>
      </div>
    </div>
  )
}

export default App