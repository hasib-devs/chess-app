import { describe, expect, it } from 'vitest';
import {
  REMATCH_INITIAL_STATUS,
  acceptRematch,
  createRematchState,
  isRematchReady,
} from './rematchState';

describe('rematch state', () => {
  it('does not reset after only one active player accepts', () => {
    let state = createRematchState({ white: 'owner', black: 'guest' });
    state = acceptRematch(state, 'owner');

    expect(isRematchReady(state)).toBe(false);
  });

  it('is ready after both active players accept', () => {
    let state = createRematchState({ white: 'owner', black: 'guest' });
    state = acceptRematch(state, 'owner');
    state = acceptRematch(state, 'guest');

    expect(isRematchReady(state)).toBe(true);
  });

  it('ignores spectator acceptance', () => {
    let state = createRematchState({ white: 'owner', black: 'guest' });
    state = acceptRematch(state, 'spectator');

    expect(isRematchReady(state)).toBe(false);
  });

  it('starts a rematch in active status', () => {
    expect(REMATCH_INITIAL_STATUS).toBe('ACTIVE');
  });
});
