import { Chess } from 'chess.js';
import { parseSnapshotPayload } from './free4TalkProtocol';

export function createMatch(ownerId, opponentId) {
  return {
    chess: new Chess(),
    activePlayers: { white: ownerId, black: opponentId },
  };
}

export function applyOwnerMove(match, move) {
  if (!match?.chess || match.chess.turn() !== 'w') return false;

  try {
    return Boolean(match.chess.move(move));
  } catch {
    return false;
  }
}

export function applySnapshot(match, snapshot) {
  const parsed = parseSnapshotPayload(snapshot);
  if (!parsed) return false;
  if (
    parsed.activePlayers?.white !== match.activePlayers.white ||
    parsed.activePlayers?.black !== match.activePlayers.black
  ) return false;

  try {
    if (parsed.pgn?.trim()) {
      match.chess.loadPgn(parsed.pgn);
    } else {
      match.chess.load(parsed.fen);
    }
    return true;
  } catch {
    return false;
  }
}

export function getMatchStatus(match) {
  if (!match?.chess) return 'INACTIVE';
  if (match.chess.isCheckmate()) return 'CHECKMATE';
  if (match.chess.isStalemate()) return 'STALEMATE';
  if (match.chess.isInsufficientMaterial()) return 'INSUFFICIENT_MATERIAL';
  if (match.chess.isThreefoldRepetition()) return 'THREEFOLD_REPETITION';
  if (match.chess.isDrawByFiftyMoves()) return 'FIFTY_MOVE';
  if (match.chess.isDraw()) return 'DRAW';
  return 'ACTIVE';
}
