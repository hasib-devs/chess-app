import { useState, useCallback } from 'react';
import { Chess } from 'chess.js';
import { Square } from './Square';
import { PIECE_LABELS, squareColor, squareName, createChess } from '../utils/chessHelpers';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export function ChessBoard({ initialFen, onMove, myColor, disabled }) {
  const [chess] = useState(() => {
    const c = new Chess();
    if (initialFen) c.load(initialFen);
    return c;
  });
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [legalMoves, setLegalMoves] = useState([]);

  const handleSquareClick = useCallback(
    (square) => {
      if (disabled) return;

      const piece = chess.get(square);
      const turn = chess.turn();

      if (selectedSquare) {
        const move = chess.move({
          from: selectedSquare,
          to: square,
          promotion: 'q',
        });

        if (move) {
          setSelectedSquare(null);
          setLegalMoves([]);
          onMove(move);
        } else {
          setSelectedSquare(null);
          setLegalMoves([]);
          if (piece && piece.color === turn) {
            setSelectedSquare(square);
            setLegalMoves(chess.moves({ square, verbose: true }));
          }
        }
      } else {
        if (piece && piece.color === turn) {
          setSelectedSquare(square);
          setLegalMoves(chess.moves({ square, verbose: true }));
        }
      }
    },
    [chess, disabled, selectedSquare]
  );

  const isLegalTarget = useCallback(
    (square) => legalMoves.some((m) => m.to === square),
    [legalMoves]
  );

  const board = chess.board();

  return (
    <div className="chessboard">
      {board.map((row, rankIndex) =>
        row.map((piece, fileIndex) => {
          const square = squareName(fileIndex, rankIndex);
          const color = squareColor(fileIndex, rankIndex);
          const isSelected = selectedSquare === square;
          const isLegal = isLegalTarget(square);
          const pieceSymbol = piece ? PIECE_LABELS[piece.color][piece.type] : '';

          return (
            <button
              key={square}
              className={`square ${color} ${isSelected ? 'selected' : ''} ${isLegal ? 'legal' : ''}`}
              onClick={() => handleSquareClick(square)}
              aria-label={piece
                ? `${piece.color} ${piece.type} on ${square}`
                : `Empty square ${square}`}
            >
              <span className="piece">{pieceSymbol}</span>
            </button>
          );
        })
      )}
    </div>
  );
}

export default ChessBoard;
