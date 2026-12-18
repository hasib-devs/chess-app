# Free4Talk Chess MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement an owner-selected, spectator-capable, owner-authoritative two-player Chess MVP for Free4Talk.

**Architecture:** Keep React/Vite and `chess.js`, isolate Free4Talk transport in a hook, and isolate match-state/protocol decisions in a pure controller module. The owner validates moves and broadcasts canonical snapshots; guests submit moves and spectators are read-only.

**Tech Stack:** React 18, Vite 5, chess.js 1.0 beta, Vitest, Free4Talk `window.postMessage`.

**Spec:** `docs/superpowers/specs/2026-12-19-free4talk-chess-mvp-design.md`

## Global Constraints

- Owner and selected guest are the only active players; all other participants are spectators.
- Owner is White and selected guest is Black.
- Owner is authoritative; guest messages cannot directly mutate canonical state.
- State-changing messages use Free4Talk TCP.
- Free4Talk integration validates `event.source` and `event.origin`.
- Apps remain GitHub Pages-compatible and require `index.html` plus 48×48 `icon.png`.
- In `MINIMIZED`, audio is muted and app state continues.

## Review Focus

- Missing/late participant data must not assign arbitrary active players; test lobby waits and snapshot handling.
- Forged or non-active participant move messages must be ignored; test sender authorization.
- Guest move submission must not mutate local guest state until owner snapshot arrives; test optimistic-update absence.
- Snapshot FEN alone must preserve move history where required; test repetition/draw state with canonical state payload.
- Reconnection/late join must receive the current snapshot; test snapshot request and response.
- A rematch offer must not start until both active players accept; test one-accept/no-start and both-accept/reset.
- An owner snapshot broadcast must reach active players and spectators by participant ID; test all participant routing and spectator read-only state.

---

### Task 1: Test and protocol foundation

**Files:**
- Create: `src/game/free4TalkProtocol.js`
- Create: `src/game/free4TalkProtocol.test.js`
- Modify: `package.json`

**Interfaces:**
- Produces: `createSnapshotPayload(gameState)`, `parseSnapshotPayload(payload)`, `isAuthorizedMoveSender(message, activePlayers)`, `isStateChangingCommand(command)`.
- Consumes: no Free4Talk transport.

- [ ] **Step 1: Add `vitest`, `jsdom`, `@testing-library/react`, and `@testing-library/jest-dom` dev dependencies; add `test: unit` and `test` scripts in `package.json`.**
- [ ] **Step 2: Write failing tests for snapshot serialization and sender authorization.**
- [ ] **Step 3: Run `npm test -- --run src/game/free4TalkProtocol.test.js` and verify it fails before implementation.**
- [ ] **Step 4: Implement `src/game/free4TalkProtocol.js` with exact exported names listed in Interfaces; snapshots must include `fen`, `pgn`, `status`, `activePlayers`, and `moveNumber`.**
- [ ] **Step 5: Run the test and verify PASS.**
- [ ] **Step 6: Commit the protocol and tests.**

### Task 2: Authoritative match controller

**Files:**
- Create: `src/game/matchController.js`
- Create: `src/game/matchController.test.js`
- Modify: `src/game/free4TalkProtocol.js`

**Interfaces:**
- Consumes: `chess.js`, protocol payload helpers.
- Produces: `createMatch(ownerId, opponentId)`, `applyOwnerMove(match, move)`, `applySnapshot(match, snapshot)`, `getMatchStatus(match)`.

- [ ] **Step 1: Write tests for owner/opponent assignment, illegal moves, canonical snapshot application, and unauthorized sender moves.**
- [ ] **Step 2: Run tests and verify failures.**
- [ ] **Step 3: Implement `matchController.js` with owner White and opponent Black assignment.**
- [ ] **Step 4: Run tests and verify PASS.**
- [ ] **Step 5: Commit the match controller and tests.**

### Task 3: Free4Talk transport hardening

**Files:**
- Modify: `src/hooks/useFree4Talk.js`
- Create: `src/hooks/useFree4Talk.test.js`

**Interfaces:**
- Produces: existing hook fields plus `sendMessage`, `isReady`, `participantList`, and `displayMode`.
- Rejects postMessage events not sourced by `window.parent` or not from `https://www.free4talk.com`.

- [ ] **Step 1: Write tests for origin/source rejection and READY/participant handling.**
- [ ] **Step 2: Run tests and verify failure.**
- [ ] **Step 3: Harden `useFree4Talk.js` and preserve existing command handling.**
- [ ] **Step 4: Run tests and verify PASS.**
- [ ] **Step 5: Commit the transport hardening and tests.**

### Task 4: Lobby and opponent selection

**Files:**
- Create: `src/components/Lobby.jsx`
- Modify: `src/App.jsx`
- Modify: `src/index.css`

**Interfaces:**
- Lobby consumes participant list and current participant ID.
- Lobby produces `onSelectOpponent(opponentId)`.
- App assigns owner as White and selected guest as Black.

- [ ] **Step 1: Write component tests asserting owner cannot select themselves and guest/spectator choices are not owner UI.**
- [ ] **Step 2: Run tests and verify failure.**
- [ ] **Step 3: Implement Lobby and owner selection flow.**
- [ ] **Step 4: Run tests and verify PASS.**
- [ ] **Step 5: Commit lobby selection and tests.**

### Task 5: Owner-authoritative move and snapshot flow

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/components/ChessBoard.jsx`
- Modify: `src/game/matchController.js`

**Interfaces:**
- Owner move produces canonical snapshot broadcast.
- Guest move produces `MOVE_REQUEST` to owner.
- Snapshot payload includes FEN and PGN/move history sufficient for draw/repetition state.
- `ChessBoard` receives controlled `fen`, `orientation`, and `disabled` props and reports attempted moves through `onMove`; it must not maintain a separate authoritative `Chess` instance.

- [ ] **Step 1: Write tests for owner move broadcast, guest request routing, snapshot application, and controlled-board move reporting.**
- [ ] **Step 2: Run tests and verify failure.**
- [ ] **Step 3: Implement owner/guest/spectator message flow.**
- [ ] **Step 4: Run tests and verify PASS.**
- [ ] **Step 5: Commit move and snapshot flow.**

### Task 6: Spectator and rejoin synchronization

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/game/matchController.js`

**Interfaces:**
- Non-active participants render read-only board.
- Late join/rejoin requests a snapshot.
- Owner responds to snapshot requests with canonical state.
- Owner broadcasts canonical snapshots to active players and every current participant ID, deduplicated; recipients outside the match remain spectators.

- [ ] **Step 1: Write tests for spectator read-only behavior, snapshot request/response, and broadcast routing to active players plus spectators.**
- [ ] **Step 2: Run tests and verify failure.**
- [ ] **Step 3: Implement spectator and rejoin synchronization.**
- [ ] **Step 4: Run tests and verify PASS.**
- [ ] **Step 5: Commit spectator synchronization.**

### Task 7: Game outcomes, resign, and rematch

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/components/GameStatus.jsx`
- Modify: `src/index.css`

**Interfaces:**
- State displays checkmate, stalemate, insufficient material, repetition, fifty-move, and resign outcomes.
- Rematch requires both active players to accept; one acceptance is pending and does not reset. Owner broadcasts a new canonical initial snapshot only after both active players accept.

- [ ] **Step 1: Write tests for supported terminal outcomes, resign/rematch messages, one-accept/no-reset, and both-accept/reset.**
- [ ] **Step 2: Run tests and verify failure.**
- [ ] **Step 3: Implement UI/actions and owner broadcasts.**
- [ ] **Step 4: Run tests and verify PASS.**
- [ ] **Step 5: Commit outcomes and rematch behavior.**

### Task 8: Free4Talk packaging and build verification

**Files:**
- Modify: `package.json`
- Modify: `vite.config.js`
- Modify: `index.source.html`
- Verify: `icon.png`

- [ ] **Step 1: Verify icon dimensions are exactly 48×48.**
- [ ] **Step 2: Ensure build output and relative asset URLs are GitHub Pages-compatible.**
- [ ] **Step 3: Run `npm test -- --run` and `npm run build`; verify all pass.**
- [ ] **Step 4: Inspect generated `index.html` and assets for publishing suitability.**
- [ ] **Step 5: Commit the verified MVP changes and verify the worktree is clean except for intentionally ignored/generated publishing output per repository convention.**
