'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { Chess, Square } from 'chess.js'
import {
  FaRegChessKing,
  FaRegChessQueen,
  FaRegChessRook,
  FaRegChessBishop,
  FaRegChessKnight,
  FaRegChessPawn,
  FaChessKing,
  FaChessQueen,
  FaChessRook,
  FaChessBishop,
  FaChessKnight,
  FaChessPawn,
} from 'react-icons/fa6'

interface Player {
  id: string
  name: string
}

interface ScoreEntry {
  name: string
  wins: number
}

const ChessPage = () => {
  const [players, setPlayers] = useState<Player[]>([])
  const [scoreboard, setScoreboard] = useState<ScoreEntry[]>([])
  const [game, setGame] = useState(new Chess())
  const [board, setBoard] = useState(game.board())
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null)
  const [gameStatus, setGameStatus] = useState<string>('playing')
  const [playerOneName, setPlayerOneName] = useState<string>('Player 1')
  const [playerTwoName, setPlayerTwoName] = useState<string>('Player 2')

  useEffect(() => {
    const fetchPlayersAndScoreboard = async () => {
      try {
        const [playersResponse, scoreboardResponse] = await Promise.all([
          fetch('/api/chess'),
          fetch('/api/scoreboard'),
        ])

        const playersData = await playersResponse.json()
        const scoreboardData = await scoreboardResponse.json()

        setPlayers(playersData)
        setScoreboard(scoreboardData)
      } catch (error) {
        console.error('Error fetching data:', error)
      }
    }
    fetchPlayersAndScoreboard()
  }, [])

  const handleSquareClick = useCallback(
    (square: string) => {
      if (gameStatus !== 'playing') return

      if (selectedSquare) {
        try {
          const move = game.move({
            from: selectedSquare as Square,
            to: square as Square,
            promotion: 'q',
          })
          if (move) {
            setBoard(game.board())
            setSelectedSquare(null)

            if (game.isCheckmate()) setGameStatus('checkmate')
            else if (game.isStalemate()) setGameStatus('stalemate')
            else if (game.isDraw()) setGameStatus('draw')
            else if (game.isGameOver()) setGameStatus('game over')
            else if (game.isCheck()) setGameStatus('check')
          } else {
            setSelectedSquare(null)
          }
        } catch (e) {
          console.error('Error making move:', e)
          setSelectedSquare(null)
        }
      } else {
        const piece = game.get(square as Square)
        if (piece && piece.color === game.turn()) {
          setSelectedSquare(square === selectedSquare ? null : square)
        }
      }
    },
    [game, selectedSquare, gameStatus]
  )

  const getPieceSymbol = (piece: { type: string; color: string }) => {
    const pieceIcons: { [key: string]: { [key: string]: React.ElementType } } = {
      b: {
        p: FaRegChessPawn,
        n: FaRegChessKnight,
        b: FaRegChessBishop,
        r: FaRegChessRook,
        q: FaRegChessQueen,
        k: FaRegChessKing,
      },
      w: {
        p: FaChessPawn,
        n: FaChessKnight,
        b: FaChessBishop,
        r: FaChessRook,
        q: FaChessQueen,
        k: FaChessKing,
      },
    }
    const IconComponent = pieceIcons[piece.color][piece.type]
    return <IconComponent size={32} />
  }

  const renderSquare = (i: number) => {
    const file = String.fromCharCode(97 + (i % 8))
    const rank = Math.floor(i / 8) + 1
    const square = `${file}${rank}`
    const piece = game.get(square as Square)
    const isLightSquare =
      (file.charCodeAt(0) - 'a'.charCodeAt(0) + rank) % 2 === 0
    let bgColorClass = isLightSquare ? 'bg-card/80' : 'bg-black'
    const isSelected = selectedSquare === square

    if (isSelected) bgColorClass = 'bg-yellow-300'

    const pieceColorClass = piece
      ? piece.color === 'b'
        ? 'text-gray-500'
        : 'text-gray-300'
      : ''

    return (
      <div
        key={square}
        className={`w-16 h-16 flex items-center justify-center text-3xl font-bold
          ${bgColorClass} ${isSelected ? 'ring-4 ring-blue-500' : ''}`}
        onClick={() => handleSquareClick(square)}
      >
        {piece && (
          <span className={`text-3xl ${pieceColorClass} drop-shadow-lg`}>
            {getPieceSymbol(piece)}
          </span>
        )}
      </div>
    )
  }

  const renderBoard = () => {
    const squares = []
    for (let i = 0; i < 64; i++) {
      squares.push(renderSquare(i))
    }
    return (
      <div className="grid grid-cols-8 grid-rows-8 w-[512px] h-[512px] border border-gray-800">
        {squares}
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center py-6 bg-gray-900 text-white">
      <h1 className="text-4xl font-bold mb-8">Chess Game</h1>

      {/* Centered container */}
     <div className="flex justify-center border border-gray-600 w-full max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-4 items-center justify-center">
          {/* Left column - player inputs */}
          <div className="flex flex-col items-center space-y-4">
            <input
              type="text"
              value={playerOneName}
              onChange={(e) => setPlayerOneName(e.target.value)}
              className="p-2 rounded bg-gray-700 text-white"
              placeholder="Player 1 Name"
            />
            <input
              type="text"
              value={playerTwoName}
              onChange={(e) => setPlayerTwoName(e.target.value)}
              className="p-2 rounded bg-gray-700 text-white"
              placeholder="Player 2 Name"
            />
          </div>

          {/* Middle column - chess board */}
          <div className="col-span-2 flex flex-col items-center justify-center">
            <div className="flex flex-col items-center">
              {renderBoard()}
              {gameStatus !== 'playing' && (
                <button
                  className="mt-8 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg transition duration-300 ease-in-out transform hover:scale-105"
                  onClick={() => {
                    setGame(new Chess())
                    setBoard(new Chess().board())
                    setSelectedSquare(null)
                    setGameStatus('playing')
                  }}
                >
                  Play Again
                </button>
              )}
            </div>
          </div>

          {/* Right column - players and scoreboard */}
          <div className="flex flex-col items-center p-4 bg-gray-800 rounded-lg shadow-lg">
            {gameStatus && (
              <div
                className={`text-3xl mb-4 font-extrabold ${
                  gameStatus !== 'playing'
                    ? 'text-red-500 animate-pulse'
                    : ''
                }`}
              >
                Game Status: {gameStatus.toUpperCase()}
              </div>
            )}

            <h2 className="text-2xl font-bold mb-4">Players</h2>
            {players.length > 0 ? (
              <ul className="list-disc list-inside mb-4">
                {players.map((player) => (
                  <li key={player.id} className="text-xl">
                    {player.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-4">No players found.</p>
            )}

            <h2 className="text-2xl font-bold mb-4">Scoreboard</h2>
            {scoreboard.length > 0 ? (
              <ul className="list-disc list-inside">
                {scoreboard.map((entry, index) => (
                  <li key={index} className="text-xl">
                    {entry.name}: {entry.wins} wins
                  </li>
                ))}
              </ul>
            ) : (
              <p>No scoreboard data.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChessPage
