import { Chess } from 'chess.js';

export const PIECE_UNICODE = {
  w: { K: '&#9812;', Q: '&#9813;', R: '&#9814;', B: '&#9815;', N: '&#9816;', P: '&#9817;' },
  b: { K: '&#9818;', Q: '&#9819;', R: '&#9820;', B: '&#9821;', N: '&#9822;', P: '&#9823;' },
};

export const PIECE_LABELS = {
  w: { K: '\u2654', Q: '\u2655', R: '\u2656', B: '\u2657', N: '\u2658', P: '\u2659' },
  b: { K: '\u265A', Q: '\u265B', R: '\u265C', B: '\u265D', N: '\u265E', P: '\u265F' },
};

export function createChess() {
  return new Chess();
}

export function squareColor(fileIndex, rankIndex) {
  return (fileIndex + rankIndex) % 2 === 0 ? 'dark' : 'light';
}

export function squareName(fileIndex, rankIndex) {
  const file = String.fromCharCode(97 + fileIndex);
  const rank = 8 - rankIndex;
  return `${file}${rank}`;
}

export function parseSquare(name) {
  const file = name.charCodeAt(0) - 97;
  const rank = 8 - parseInt(name[1], 10);
  return { file, rank };
}
