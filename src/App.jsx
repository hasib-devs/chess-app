import { useState, useCallback, useEffect, useRef } from 'react';
import { Chess } from 'chess.js';
import { useFree4Talk, ROLE, DISPLAY_MODE } from './hooks/useFree4Talk';
import { createChess, PIECE_LABELS } from './utils/chessHelpers';
import ChessBoard from './components/ChessBoard';
import GameStatus from './components/GameStatus';

export default function App() {
  const {
    me,
    participantList,
    displayMode,
    isReady,
    sendMessage,
    on,
    off,
  } = useFree4Talk();

  const [chess] = useState(() => createChess());
  const [myColor, setMyColor] = useState(null);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const [statusText, setStatusText] = useState('Connecting...');
  const [lastMove, setLastMove] = useState(null);
  const opponentIdRef = useRef(null);
  const isOwnerRef = useRef(false);

  const isMyTurn = useCallback(() => {
    if (!myColor) return false;
    return chess.turn() === myColor;
  }, [chess, myColor]);

  const updateStatus = useCallback(() => {
    if (gameOver) {
      setStatusText(winner ? `${winner} wins!` : 'Draw');
      return;
    }
    setStatusText(isMyTurn() ? 'Your move' : `Waiting for ${colorLabel(opponentIdRef.current)}...`);
  }, [chess, gameOver, winner, isMyTurn, myColor]);

  const colorLabel = (id) => {
    if (!id) return 'opponent';
    if (isOwnerRef.current) return id === me.id ? 'you' : 'opponent';
    return id === me.id ? 'you' : 'owner';
  };

  const handleMove = useCallback(
    (move) => {
      if (!isMyTurn()) return;

      const result = chess.move(move);
      if (!result) return;

      setLastMove(move);
      setGameOver(chess.game_over());
      if (chess.game_over()) {
        setWinner(chess.in_checkmate()
          ? chess.turn() === 'w' ? 'Black' : 'White'
          : null);
      }
      updateStatus();

      if (me.role === ROLE.OWNER && opponentIdRef.current) {
        sendMessage(opponentIdRef.current, {
          type: 'MOVE',
          from: move.from,
          to: move.to,
          promotion: move.promotion,
          fen: chess.fen(),
        });
      }
    },
    [chess, me.role, sendMessage, isMyTurn, updateStatus]
  );

  const handleRemoteMove = useCallback(
    (moveData) => {
      const result = chess.move({
        from: moveData.from,
        to: moveData.to,
        promotion: moveData.promotion,
      });
      if (result) {
        setLastMove({ from: moveData.from, to: moveData.to });
        setGameOver(chess.game_over());
        if (chess.game_over()) {
          setWinner(chess.in_checkmate()
            ? chess.turn() === 'w' ? 'Black' : 'White'
            : null);
        }
        updateStatus();
      }
    },
    [chess, updateStatus]
  );

  const syncBoard = useCallback((fen) => {
    chess.load(fen);
    setGameOver(chess.game_over());
    if (chess.game_over()) {
      setWinner(chess.in_checkmate()
        ? chess.turn() === 'w' ? 'Black' : 'White'
        : null);
    }
    updateStatus();
  }, [chess, updateStatus]);

  useEffect(() => {
    if (!isReady) return;

    if (me.role === ROLE.OWNER) {
      isOwnerRef.current = true;
      const guests = participantList.filter((p) => p.role === ROLE.GUEST);
      if (guests.length > 0) {
        opponentIdRef.current = guests[0].id;
      }
      setMyColor('w');
      setStatusText('Waiting for opponent to join...');
    } else if (me.role === ROLE.GUEST) {
      isOwnerRef.current = false;
      const owner = participantList.find((p) => p.role === ROLE.OWNER);
      if (owner) {
        opponentIdRef.current = owner.id;
      }
      setMyColor('b');
      setStatusText('Waiting for game to start...');
    }
  }, [isReady, me, participantList]);

  useEffect(() => {
    const unsubscribe = [];

    unsubscribe.push(
      on('message', ({ from, data }) => {
        if (!data || !data.type) return;

        if (data.type === 'SYNC' && me.role === ROLE.GUEST) {
          syncBoard(data.fen);
          setMyColor('b');
          setStatusText('Game started. Waiting for opponent...');
          return;
        }

        if (data.type === 'MOVE' && me.role === ROLE.GUEST) {
          handleRemoteMove(data);
          setStatusText('Your move');
          return;
        }
      })
    );

    return () => {
      unsubscribe.forEach((u) => u());
      off('message');
    };
  }, [on, off, me.role, syncBoard, handleRemoteMove]);

  useEffect(() => {
    if (me.role === ROLE.OWNER && opponentIdRef.current && !gameOver) {
      sendMessage(opponentIdRef.current, {
        type: 'SYNC',
        fen: chess.fen(),
      });
    }
  }, [me.role, opponentIdRef.current, chess, gameOver, sendMessage]);

  useEffect(() => {
    if (displayMode === DISPLAY_MODE.MINIMIZED) {
      document.body.style.filter = 'grayscale(1)';
    } else {
      document.body.style.filter = 'none';
    }
  }, [displayMode]);

  if (!isReady) {
    return (
      <div className="app loading">
        <div className="spinner"></div>
        <div>Connecting to Free4Talk...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Chess</h1>
        <div className="role-badge">
          {me.role === ROLE.OWNER ? 'Owner (White)' : 'Guest (Black)'}
        </div>
      </header>

      <div className="board-container">
        <ChessBoard
          initialFen={chess.fen()}
          onMove={handleMove}
          myColor={myColor}
          disabled={!isMyTurn() || gameOver || !opponentIdRef.current}
        />
      </div>

      <div className="footer">
        <GameStatus
          status={statusText}
          myColor={myColor}
          turn={chess.turn()}
          gameOver={gameOver}
          winner={winner}
        />
        <div className="fen">{chess.fen()}</div>
      </div>
    </div>
  );
}
