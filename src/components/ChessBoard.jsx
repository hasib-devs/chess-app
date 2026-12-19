import { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { PIECE_LABELS, squareColor, squareName } from '../utils/chessHelpers';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];

export default function ChessBoard({ fen, orientation = 'white', disabled, onMove }) {
  const [selectedSquare, setSelectedSquare] = useState(null);
  const chess = useMemo(() => {
    const next = new Chess();
    next.load(fen);
    return next;
  }, [fen]);
  const ranks = orientation === 'white' ? RANKS : [...RANKS].reverse();
  const files = orientation === 'white' ? FILES : [...FILES].reverse();
  const legalMoves = selectedSquare
    ? chess.moves({ square: selectedSquare, verbose: true })
    : [];

  const handleSquareClick = (square) => {
    if (disabled) return;
    const piece = chess.get(square);
    if (selectedSquare) {
      const legal = legalMoves.find((move) => move.to === square);
      if (legal) {
        onMove({
          from: selectedSquare,
          to: square,
          promotion: legal.promotion ?? 'q',
        });
        setSelectedSquare(null);
        return;
      }
      setSelectedSquare(null);
    }
    if (piece && piece.color === chess.turn()) {
      setSelectedSquare(square);
    }
  };

  return (
    <div className={`chessboard orientation-${orientation}`}>
      {ranks.flatMap((rank, rankIndex) =>
        files.map((file, fileIndex) => {
          const square = `${file}${rank}`;
          const piece = chess.get(square);
          const boardFileIndex = FILES.indexOf(file);
          const boardRankIndex = 8 - rank;
          const isLegal = legalMoves.some((move) => move.to === square);
          const pieceSymbol = piece ? PIECE_LABELS[piece.color][piece.type] : '';

          return (
            <button
              key={square}
              type="button"
              className={`square ${squareColor(boardFileIndex, boardRankIndex)} ${selectedSquare === square ? 'selected' : ''} ${isLegal ? 'legal' : ''}`}
              onClick={() => handleSquareClick(square)}
              aria-label={piece ? `${piece.color} ${piece.type} on ${square}` : `Empty square ${square}`}
            >
              <span className="piece">{pieceSymbol}</span>
            </button>
          );
        })
      )}
    </div>
  );
}
