import { describe, expect, it } from 'vitest';
import { getSnapshotRecipients, isSpectator } from './syncHelpers';

describe('spectator synchronization helpers', () => {
  it('deduplicates snapshot recipients and includes active players and spectators', () => {
    expect(getSnapshotRecipients(
      ['owner', 'guest', 'spectator', 'owner'],
      'owner',
      { white: 'owner', black: 'guest' }
    )).toEqual(['guest', 'spectator']);
  });

  it('identifies only active players as non-spectators', () => {
    expect(isSpectator('spectator', { white: 'owner', black: 'guest' })).toBe(true);
    expect(isSpectator('guest', { white: 'owner', black: 'guest' })).toBe(false);
  });
});
