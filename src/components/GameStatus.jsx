export function GameStatus({ status, myColor, turn, gameOver, winner }) {
  const colorLabel = myColor === 'w' ? 'White' : 'Black';
  const turnLabel = turn === 'w' ? 'White' : 'Black';

  if (gameOver) {
    if (winner) {
      return <div className="status game-over">Game Over — {winner} wins!</div>;
    }
    return <div className="status game-over">Game Over — Draw</div>;
  }

  return (
    <div className="status">
      <div>You are playing as {colorLabel}.</div>
      <div>Turn: {turnLabel}</div>
      {turn === myColor ? <div>Your move</div> : <div>Waiting for opponent...</div>}
    </div>
  );
}

export default GameStatus;
