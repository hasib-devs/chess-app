export function createRematchState(activePlayers) {
  return { activePlayers, accepted: [] };
}

export function acceptRematch(state, participantId) {
  const isActive = participantId === state.activePlayers.white ||
    participantId === state.activePlayers.black;
  if (!isActive || state.accepted.includes(participantId)) return state;
  return { ...state, accepted: [...state.accepted, participantId] };
}

export function isRematchReady(state) {
  return state.accepted.includes(state.activePlayers.white) &&
    state.accepted.includes(state.activePlayers.black);
}

export const REMATCH_INITIAL_STATUS = 'ACTIVE';
