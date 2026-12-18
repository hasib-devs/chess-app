export function isSpectator(participantId, activePlayers) {
  if (!activePlayers) return true;
  return participantId !== activePlayers.white && participantId !== activePlayers.black;
}

export function getSnapshotRecipients(participantIds, senderId, activePlayers) {
  if (!activePlayers) return [];
  return [...new Set(participantIds)].filter(
    (id) => id !== senderId && (
      id === activePlayers.white ||
      id === activePlayers.black ||
      isSpectator(id, activePlayers)
    )
  );
}
