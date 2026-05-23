import { useState } from 'react'
import './App.css'

const EMPTY = ''
const X = 'X'
const O = 'O'

function App() {
  const [gameState, setGameState] = useState(Array(9).fill().map(() => ({
    cells: Array(9).fill(EMPTY),
    winner: null
  })))
  const [currentPlayer, setCurrentPlayer] = useState(X)
  const [activeBoard, setActiveBoard] = useState(null)
  const [gameStatus, setGameStatus] = useState('playing')
  const [message, setMessage] = useState(`${X}'s turn`)

  const getWinner = (cells) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ]
    
    for (const [a, b, c] of lines) {
      if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
        return cells[a]
      }
    }
    
    if (cells.every(cell => cell !== EMPTY)) {
      return 'draw'
    }
    
    return null
  }

  const checkMainWinner = (state) => {
    const mainBoard = state.map(board => board.winner)
    const claimedCount = mainBoard.filter(w => w !== null).length
    if (claimedCount < 3) return null
    
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ]
    
    for (const [a, b, c] of lines) {
      if (mainBoard[a] && mainBoard[a] === mainBoard[b] && mainBoard[a] === mainBoard[c]) {
        return mainBoard[a]
      }
    }
    
    if (claimedCount === 9) return 'draw'
    return null
  }

  const handleCellClick = (boardIndex, cellIndex) => {
    if (gameStatus !== 'playing') return
    
    const board = gameState[boardIndex]
    if (board.winner || board.cells[cellIndex] !== EMPTY) return
    if (activeBoard !== null && activeBoard !== boardIndex) return
    
    const newGameState = gameState.map(state => ({ ...state, cells: [...state.cells] }))
    newGameState[boardIndex].cells[cellIndex] = currentPlayer
    
    const winner = getWinner(newGameState[boardIndex].cells)
    const isDraw = winner === 'draw'
    if (winner && winner !== 'draw') {
      newGameState[boardIndex].winner = currentPlayer
    } else if (isDraw) {
      newGameState[boardIndex].cells = Array(9).fill(EMPTY)
    }
    
    setGameState(newGameState)
    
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
    
    const nextPlayer = currentPlayer === X ? O : X
    const nextBoard = cellIndex
    const nextBoardState = newGameState[nextBoard]
    
    if (nextBoardState.winner) {
      setActiveBoard(null)
      setMessage(`${nextPlayer}'s turn - Choose any available board`)
    } else if (isDraw && nextBoard === boardIndex) {
      setActiveBoard(null)
      setMessage(`${nextPlayer}'s turn - Choose any available board`)
    } else {
      setActiveBoard(nextBoard)
      setMessage(`${nextPlayer}'s turn - Must play in board ${nextBoard + 1}`)
    }
    
    setCurrentPlayer(nextPlayer)
  }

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

  const isBoardActive = (boardIndex) => {
    return activeBoard === null || activeBoard === boardIndex
  }

  const getBoardOverlay = (boardIndex) => {
    const board = gameState[boardIndex]
    if (board.winner) {
      return (
        <div className={`board-overlay winner-overlay ${board.winner === X ? 'x-overlay' : 'o-overlay'}`}>
          <div className={`winner-mark ${board.winner === X ? 'x-winner' : 'o-winner'}`}>
            {board.winner}
          </div>
        </div>
      )
    }
    return null
  }

  const formatMessage = (msg) => {
    return msg
      .replace(/\bX\b/g, '<span class="status-x">X</span>')
      .replace(/\bO\b/g, '<span class="status-o">O</span>')
  }

  return (
    <div className="app">
      <div className="game-container">
        <h1>Super Tic Tac Toe</h1>
        <div className="game-status" dangerouslySetInnerHTML={{ __html: formatMessage(message) }}></div>
        
        <div className="unified-board">
          {gameState.map((board, boardIndex) => (
            <div 
              key={`board-${boardIndex}`}
              className={`board-wrapper ${isBoardActive(boardIndex) ? 'active' : 'inactive'}`}
            >
              <div className="board-label">Board {boardIndex + 1}</div>
              <div className={`board ${board.winner ? 'claimed' : ''}`}>
                {board.cells.map((cell, cellIndex) => (
                  <button
                    key={`cell-${boardIndex}-${cellIndex}`}
                    className={`cell ${cell === X ? 'x-cell' : cell === O ? 'o-cell' : ''}`}
                    onClick={() => handleCellClick(boardIndex, cellIndex)}
                    disabled={!isBoardActive(boardIndex) || gameStatus !== 'playing' || board.winner || cell !== EMPTY}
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