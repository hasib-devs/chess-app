import { useState, useCallback } from 'react';
import { PIECE_LABELS, squareColor, squareName, createChess } from '../utils/chessHelpers';

export function Square({ square, piece, selected, onClick }) {
  const color = squareColor(
    square.charCodeAt(0) - 97,
    8 - parseInt(square[1], 10)
  );
  const isSelected = selected === square;
  const pieceSymbol = piece ? PIECE_LABELS[piece.color][piece.type] : '';

  return (
    <button
      className={`square ${color} ${isSelected ? 'selected' : ''}`}
      onClick={() => onClick(square)}
      aria-label={piece ? `${piece.color} ${piece.type} on ${square}` : `Empty square ${square}`}
    >
      <span className="piece">{pieceSymbol}</span>
    </button>
  );
}

export default Square;
