const SNAPSHOT_FIELDS = [
  'fen',
  'pgn',
  'status',
  'activePlayers',
  'moveNumber',
];

const STATE_CHANGING_COMMANDS = new Set([
  'MOVE_REQUEST',
  'SNAPSHOT',
  'SNAPSHOT_REQUEST',
  'SELECTION',
  'RESIGN',
  'REMATCH_ACCEPT',
]);

export function createSnapshotPayload(gameState) {
  return Object.fromEntries(
    SNAPSHOT_FIELDS.map((field) => [field, gameState[field]])
  );
}

export function parseSnapshotPayload(payload) {
  if (!payload || typeof payload !== 'object') return null;
  if (!SNAPSHOT_FIELDS.every((field) => Object.hasOwn(payload, field))) return null;

  return Object.fromEntries(
    SNAPSHOT_FIELDS.map((field) => [field, payload[field]])
  );
}

export function isAuthorizedMoveSender(message, activePlayers) {
  if (!message || !activePlayers) return false;
  return message.from === activePlayers.white || message.from === activePlayers.black;
}

export function isStateChangingCommand(command) {
  return STATE_CHANGING_COMMANDS.has(command);
}

export function createMatchSnapshotPayload(chess, activePlayers, statusOverride) {
  return createSnapshotPayload({
    fen: chess.fen(),
    pgn: chess.pgn(),
    status: statusOverride ?? 'ACTIVE',
    activePlayers,
    moveNumber: chess.moveNumber(),
  });
}
