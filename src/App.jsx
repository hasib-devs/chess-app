import { useCallback, useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import Lobby from './components/Lobby';
import ChessBoard from './components/ChessBoard';
import GameStatus from './components/GameStatus';
import { useFree4Talk, ROLE, DISPLAY_MODE } from './hooks/useFree4Talk';
import { parseSnapshotPayload } from './game/free4TalkProtocol';
import { getSnapshotRecipients, isSpectator } from './game/syncHelpers';
import {
  REMATCH_INITIAL_STATUS,
  acceptRematch,
  createRematchState,
  isRematchReady,
} from './game/rematchState';

const INITIAL_STATUS = 'ACTIVE';

function statusText(chess, activePlayers, me, spectator) {
  if (chess.isCheckmate()) return 'Checkmate';
  if (chess.isStalemate()) return 'Stalemate';
  if (chess.isDraw()) return 'Draw';
  if (spectator) return 'Spectating';
  return chess.turn() === 'w' && activePlayers.white === me.id ||
    chess.turn() === 'b' && activePlayers.black === me.id
    ? 'Your move'
    : 'Waiting for opponent';
}

export default function App() {
  const {
    me,
    participantList,
    displayMode,
    isReady,
    sendMessage,
    on,
  } = useFree4Talk();
  const chessRef = useRef(new Chess());
  const [fen, setFen] = useState(chessRef.current.fen());
  const [activePlayers, setActivePlayers] = useState(null);
  const [opponentId, setOpponentId] = useState(null);
  const [snapshotStatus, setSnapshotStatus] = useState(INITIAL_STATUS);
  const [rematchState, setRematchState] = useState(null);

  const spectator = isSpectator(me.id, activePlayers);

  const broadcast = useCallback((recipients, payload) => {
    if (recipients.length) sendMessage(recipients, payload);
  }, [sendMessage]);

  const broadcastSnapshot = useCallback((players, chess, participants, statusOverride) => {
    const payload = {
      type: 'SNAPSHOT',
      fen: chess.fen(),
      pgn: chess.pgn(),
      status: statusOverride ?? snapshotStatus,
      activePlayers: players,
      moveNumber: chess.moveNumber(),
    };
    broadcast(getSnapshotRecipients(participants, me.id, players), payload);
  }, [broadcast, me.id, snapshotStatus]);

  const applySnapshot = useCallback((payload) => {
    const snapshot = parseSnapshotPayload(payload);
    if (!snapshot) return;
    if (payload.activePlayers) setActivePlayers(payload.activePlayers);
    const chess = chessRef.current;
    try {
      if (snapshot.pgn?.trim()) chess.loadPgn(snapshot.pgn);
      else chess.load(snapshot.fen);
      setFen(chess.fen());
      setSnapshotStatus(snapshot.status);
    } catch {
      // Ignore invalid snapshots.
    }
  }, []);

  const selectOpponent = useCallback((guestId) => {
    if (me.role !== ROLE.OWNER) return;
    const players = { white: me.id, black: guestId };
    chessRef.current = new Chess();
    setFen(chessRef.current.fen());
    setActivePlayers(players);
    setOpponentId(guestId);
    const selection = { type: 'SELECTION', activePlayers: players };
    const recipients = participantList
      .map((participant) => participant.id)
      .filter((id) => id !== me.id);
    broadcast(recipients, selection);
    broadcast(recipients, {
      type: 'SNAPSHOT',
      fen: chessRef.current.fen(),
      pgn: chessRef.current.pgn(),
      status: 'ACTIVE',
      activePlayers: players,
      moveNumber: chessRef.current.moveNumber(),
    });
  }, [broadcast, me.id, me.role, participantList]);

  useEffect(() => {
    if (activePlayers && me.id && me.id !== activePlayers.white) {
      sendMessage(activePlayers.white, { type: 'SNAPSHOT_REQUEST' });
    }
  }, [activePlayers, me.id, sendMessage]);

  useEffect(() => {
    const unsubscribeMessage = on('message', ({ from, data }) => {
      if (!data?.type) return;
      if (data.type === 'SELECTION' && me.role !== ROLE.OWNER) {
        setActivePlayers(data.activePlayers);
        setOpponentId(data.activePlayers.black === me.id ? data.activePlayers.white : null);
        return;
      }
      if (data.type === 'SNAPSHOT') {
        applySnapshot(data);
        return;
      }
      if (data.type === 'SNAPSHOT_REQUEST' && me.role === ROLE.OWNER) {
        broadcastSnapshot(
          activePlayers,
          chessRef.current,
          participantList.map((participant) => participant.id)
        );
        return;
      }
      if (data.type === 'RESIGN') {
        setSnapshotStatus('RESIGNED');
        if (me.role === ROLE.OWNER) {
          broadcastSnapshot(
            activePlayers,
            chessRef.current,
            participantList.map((participant) => participant.id),
            REMATCH_INITIAL_STATUS
          );
        }
        return;
      }
      if (data.type === 'REMATCH_ACCEPT' && me.role === ROLE.OWNER) {
        setRematchState((current) => {
          const next = acceptRematch(
            current ?? createRematchState(activePlayers),
            from
          );
          if (isRematchReady(next)) {
            chessRef.current = new Chess();
            setFen(chessRef.current.fen());
            setSnapshotStatus('ACTIVE');
            setRematchState(createRematchState(activePlayers));
            broadcastSnapshot(
              activePlayers,
              chessRef.current,
              participantList.map((participant) => participant.id),
              'RESIGNED'
            );
          }
          return next;
        });
        return;
      }
      if (data.type === 'MOVE_REQUEST' && me.role === ROLE.OWNER) {
        if (from !== activePlayers?.black) return;
        if (chessRef.current.turn() !== 'b') return;
        try {
          if (!chessRef.current.move(data.move)) return;
          setFen(chessRef.current.fen());
          broadcastSnapshot(
            activePlayers,
            chessRef.current,
            participantList.map((participant) => participant.id),
            REMATCH_INITIAL_STATUS
          );
        } catch {
          // Ignore invalid moves.
        }
      }
    });

    return unsubscribeMessage;
  }, [activePlayers, applySnapshot, broadcastSnapshot, me.role, on, participantList]);

  useEffect(() => {
    if (displayMode === DISPLAY_MODE.MINIMIZED) {
      document.body.style.filter = 'grayscale(1)';
      document.querySelectorAll('audio, video').forEach((element) => {
        element.muted = true;
        element.pause?.();
      });
    } else {
      document.body.style.filter = 'none';
    }
  }, [displayMode]);

  const handleMove = useCallback((move) => {
    if (!activePlayers || spectator) return;
    if (me.role === ROLE.OWNER) {
      if (chessRef.current.turn() !== 'w' || activePlayers.white !== me.id) return;
      try {
        if (!chessRef.current.move(move)) return;
        setFen(chessRef.current.fen());
        broadcastSnapshot(
          activePlayers,
          chessRef.current,
          participantList.map((participant) => participant.id),
          'RESIGNED'
        );
      } catch {
        // Ignore invalid moves.
      }
      return;
    }
    if (me.id === activePlayers.black && chessRef.current.turn() === 'b') {
      sendMessage(activePlayers.white, { type: 'MOVE_REQUEST', move });
    }
  }, [activePlayers, broadcastSnapshot, me.id, me.role, participantList, sendMessage, spectator]);

  const resign = useCallback(() => {
    if (spectator || !activePlayers) return;
    setSnapshotStatus('RESIGNED');
    if (me.role === ROLE.OWNER) {
      broadcastSnapshot(
        activePlayers,
        chessRef.current,
        participantList.map((participant) => participant.id)
      );
    } else {
      sendMessage(activePlayers.white, { type: 'RESIGN', resignedId: me.id });
    }
  }, [activePlayers, broadcastSnapshot, me.role, participantList, sendMessage, spectator]);

  const acceptRematchRequest = useCallback(() => {
    if (spectator || !activePlayers) return;
    if (me.role === ROLE.OWNER) {
      setRematchState((current) => {
        const next = acceptRematch(
          current ?? createRematchState(activePlayers),
          me.id
        );
        if (isRematchReady(next)) {
          chessRef.current = new Chess();
          setFen(chessRef.current.fen());
          setSnapshotStatus('ACTIVE');
          broadcastSnapshot(
            activePlayers,
            chessRef.current,
            participantList.map((participant) => participant.id)
          );
          return createRematchState(activePlayers);
        }
        return next;
      });
      return;
    }
    sendMessage(activePlayers.white, { type: 'REMATCH_ACCEPT' });
  }, [activePlayers, broadcastSnapshot, me.id, me.role, participantList, sendMessage, spectator]);

  if (!isReady) {
    return <div className="app loading">Connecting to Free4Talk...</div>;
  }

  if (!activePlayers) {
    if (me.role === ROLE.OWNER) {
      return (
        <Lobby
          participants={participantList}
          me={me}
          onSelectOpponent={selectOpponent}
        />
      );
    }
    return <div className="app">Waiting for owner to select opponents...</div>;
  }

  const orientation = me.id === activePlayers.black ? 'black' : 'white';
  const disabled = spectator ||
    chessRef.current.isGameOver() ||
    !(me.id === activePlayers.white && chessRef.current.turn() === 'w') &&
    !(me.id === activePlayers.black && chessRef.current.turn() === 'b');

  return (
    <main className="app">
      <header className="header">
        <h1>Chess</h1>
        <div>{spectator ? 'Spectator' : me.id === activePlayers.white ? 'White' : 'Black'}</div>
      </header>
      <div className="board-container">
        <ChessBoard
          fen={fen}
          orientation={orientation}
          disabled={disabled}
          onMove={handleMove}
        />
      </div>
      <GameStatus
        status={statusText(chessRef.current, activePlayers, me, spectator)}
        myColor={orientation === 'white' ? 'w' : 'b'}
        turn={chessRef.current.turn()}
        gameOver={chessRef.current.isGameOver()}
        winner={chessRef.current.isCheckmate()
          ? chessRef.current.turn() === 'w' ? 'Black' : 'White'
          : null}
      />
      {!spectator && (
        <div className="game-actions">
          <button type="button" onClick={resign}>Resign</button>
          <button type="button" onClick={acceptRematchRequest}>Accept rematch</button>
        </div>
      )}
    </main>
  );
}
