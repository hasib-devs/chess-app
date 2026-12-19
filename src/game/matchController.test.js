import { describe, expect, it } from 'vitest';
import {
  applyOwnerMove,
  applySnapshot,
  createMatch,
  getMatchStatus,
} from './matchController';

describe('authoritative match controller', () => {
  it('assigns owner White and opponent Black', () => {
    const match = createMatch('owner', 'guest');

    expect(match.activePlayers).toEqual({ white: 'owner', black: 'guest' });
    expect(match.chess.turn()).toBe('w');
  });

  it('rejects illegal owner moves and applies legal moves', () => {
    const match = createMatch('owner', 'guest');

    expect(applyOwnerMove(match, { from: 'e2', to: 'e5' })).toBe(false);
    expect(applyOwnerMove(match, { from: 'e2', to: 'e4' })).toBe(true);
    expect(match.chess.fen()).toContain('b KQkq');
  });

  it('restores canonical snapshots including move history', () => {
    const match = createMatch('owner', 'guest');
    applyOwnerMove(match, { from: 'e2', to: 'e4' });
    const snapshot = {
      fen: match.chess.fen(),
      pgn: match.chess.pgn(),
      status: getMatchStatus(match),
      activePlayers: match.activePlayers,
      moveNumber: 1,
    };

    const restored = createMatch('owner', 'guest');
    expect(applySnapshot(restored, snapshot)).toBe(true);
    expect(restored.chess.fen()).toBe(snapshot.fen);
  });

  it('rejects snapshots from unauthorized active-player assignments', () => {
    const match = createMatch('owner', 'guest');

    expect(applySnapshot(match, {
      fen: match.chess.fen(),
      pgn: '',
      status: 'ACTIVE',
      activePlayers: { white: 'other', black: 'guest' },
      moveNumber: 1,
    })).toBe(false);
  });
});
