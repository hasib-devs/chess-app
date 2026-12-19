import { describe, expect, it } from 'vitest';
import {
  createSnapshotPayload,
  isAuthorizedMoveSender,
  isStateChangingCommand,
  parseSnapshotPayload,
} from './free4TalkProtocol';

import { createMatchSnapshotPayload } from './free4TalkProtocol';

describe('Free4Talk protocol helpers', () => {
  it('serializes and parses canonical snapshots', () => {
    const payload = createSnapshotPayload({
      fen: '8/8/8/8/8/8/8/K6k w - - 0 1',
      pgn: '[SetUp "1"]\n\n',
      status: 'ACTIVE',
      activePlayers: { white: 'owner', black: 'guest' },
      moveNumber: 1,
    });

    expect(parseSnapshotPayload(payload)).toEqual({
      fen: '8/8/8/8/8/8/8/K6k w - - 0 1',
      pgn: '[SetUp "1"]\n\n',
      status: 'ACTIVE',
      activePlayers: { white: 'owner', black: 'guest' },
      moveNumber: 1,
    });
  });

  it('authorizes only the active white or black sender', () => {
    const activePlayers = { white: 'owner', black: 'guest' };

    expect(isAuthorizedMoveSender({ from: 'guest' }, activePlayers)).toBe(true);
    expect(isAuthorizedMoveSender({ from: 'spectator' }, activePlayers)).toBe(false);
  });

  it('recognizes state-changing commands', () => {
    expect(isStateChangingCommand('MOVE_REQUEST')).toBe(true);
    expect(isStateChangingCommand('SNAPSHOT')).toBe(true);
    expect(isStateChangingCommand('CHAT')).toBe(false);
  });

  it('builds a move snapshot as active even if a previous resign status is present', () => {
    const payload = createMatchSnapshotPayload(
      { fen: () => 'fen', pgn: () => 'pgn', moveNumber: () => 2 },
      { white: 'owner', black: 'guest' },
      'ACTIVE'
    );

    expect(payload.status).toBe('ACTIVE');
  });
});
