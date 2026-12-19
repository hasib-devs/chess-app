export default function Lobby({ participants, me, onSelectOpponent }) {
  const guests = participants.filter(
    (participant) => participant.role === 'GUEST' && participant.id !== me.id
  );

  return (
    <section className="lobby">
      <h2>Select opponent</h2>
      {guests.length === 0 ? (
        <p>Waiting for guests to join...</p>
      ) : (
        <div className="opponent-list">
          {guests.map((participant) => (
            <button
              key={participant.id}
              type="button"
              onClick={() => onSelectOpponent(participant.id)}
            >
              Select {participant.id}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
