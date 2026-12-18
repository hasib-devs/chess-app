# Free4Talk Chess MVP Design

## Intent and why

Build a fast, publishable Chess app for the Free4Talk External App Store. The MVP supports one owner-hosted two-player Chess match plus spectators in the same Free4Talk room/app session.

## Goals

- Let the owner select one guest as the opponent.
- Assign owner White and selected guest Black.
- Let every other participant receive and view the match as a spectator.
- Use Free4Talk `postMessage` integration and reliable TCP for state-changing messages.
- Keep owner-hosted canonical state synchronized with active players and spectators.
- Support normal chess outcomes, rejoin/state sync, resign, rematch, and minimized-mode behavior appropriate for a chess app.
- Preserve the existing React/Vite and `chess.js` stack unless evaluation shows a smaller or safer implementation.

## Non-goals

- Tournaments, ratings, matchmaking, accounts, persistence, or an external game server.
- Simultaneous matches or many active boards.
- Client-side authoritative moves from both players.
- Chess clock or move timers in the MVP.
- Spectator chat or spectator control.

## Anti-goals

- Treating a participant as an active player merely because they appear in the participant list.
- Allowing messages from an arbitrary sender to change or override canonical state.
- Letting Free4Talk `OWNER`/`GUEST` roles imply chess sides independently of the app assignment.

## Constraints

- External app entrypoint must remain compatible with GitHub Pages hosting and have `index.html` plus a 48×48 `icon.png`.
- Communication must validate `event.source === window.parent` and `event.origin === https://www.free4talk.com`.
- Use Free4Talk participant IDs to identify active players and spectators.
- In minimized display mode, the app must continue running and mute all audio output.
- The owner is the MVP authority for the selected match. The guest may propose moves to the owner; the owner validates and broadcasts canonical state.
- State-changing actions use TCP; no UDP dependency is required for the MVP.
- Free4Talk `OWNER`/`GUEST` session roles are separate from chess White/Black assignment.

## Approaches considered

1. **Owner-selected guest, owner-authoritative (selected).** The owner chooses the opponent, while spectators are read-only. This is smallest, has clear authority, and fits the current code.
2. **First guest accepts.** Faster selection but less predictable and permits spectators to accidentally become players.
3. **Client-peer authority.** Each player validates and broadcasts moves independently. This is faster to prototype locally but creates split-brain state and conflict handling not justified by the MVP.

The selected approach is owner-selected guest and owner-authoritative state.

## MVP behavior

### Lobby and assignment

- Owner sees eligible room guests and chooses exactly one opponent.
- Selection is explicit and is broadcast before the match starts.
- Owner is assigned White and the selected guest Black.
- Other participants are spectators.
- The owner can cancel selection or choose a different guest before the match starts.

### Match

- Only owner and selected guest may submit moves.
- Owner validates moves locally and broadcasts canonical FEN plus move metadata.
- Guest submits moves to owner for validation.
- Spectators receive canonical state but cannot submit moves.
- On late join or rejoin, the app requests or receives the latest canonical snapshot.
- Invalid or forged move messages are ignored.

### Outcomes

- Display checkmate, stalemate, insufficient material, threefold repetition, and fifty-move rule outcomes supported by `chess.js`.
- Repetition/draw detection should use canonical game state rather than a FEN-only reset.
- Provide resign and rematch actions with owner-mediated confirmation/broadcast behavior.
- A rematch starts only after both active players accept; one acceptance leaves the rematch pending.

### UI

- Show participant role, active seats, turn, game result, and move history.
- Use a responsive board suitable for normal and minimized Free4Talk presentations.
- Clearly distinguish active-player and spectator modes.
- Audio is muted while minimized.

## Left to the builder

- Exact visual layout and component styling.
- Internal message type names and sequence numbers.
- Chessboard library package if the existing board implementation is insufficient.
