const registrationRepository = require('../repositories/registrationRepository');

const LIVE_EVENTS_POOL = [
  'Table #1 (D&D): Bard rolled a Natural 20 on Persuasion!',
  'Table #2 (Catan): Longest Road card just changed hands!',
  'Craft Studio: Fresh batch of Citadel primer & brushes restocked.',
  'Club Bar: Fresh espresso & spiced chai just brewed at the counter.',
  'Main Lounge: Town nominated Suspect #4 in Blood on the Clocktower.',
  'Tournament Desk: Friday leaderboard standings updated.',
  'Library Shelf: New copy of "Terraforming Mars: Prelude" checked out.',
  'Hall A: Boss encounter Phase 2 started at the Dragon Table!'
];

const VIBE_LEVELS = ['Chill & Cozy', 'Lively Strategy', 'Epic Campaign Energy', 'Tournament Hype'];

let pollCounter = 0;

function getLiveClubPulse() {
  pollCounter += 1;
  const sessions = registrationRepository.getAllSessionsWithAvailability();
  const registrations = registrationRepository.getAllRegistrations();

  const totalSeats = sessions.reduce((sum, s) => sum + s.maxSeats, 0);
  const totalReserved = sessions.reduce((sum, s) => sum + s.reservedSeats, 0);

  const activePlayersInHall = totalReserved + Math.floor(Math.random() * 6) + 4;
  const diceRollsThisHour = 120 + pollCounter * 7 + Math.floor(Math.random() * 15);
  const coffeeCupsLeft = Math.max(2, 24 - (pollCounter % 18) + Math.floor(Math.random() * 3));
  const currentVibe = VIBE_LEVELS[Math.floor(Math.random() * VIBE_LEVELS.length)];

  const shuffled = [...LIVE_EVENTS_POOL].sort(() => 0.5 - Math.random());
  const liveFeed = shuffled.slice(0, 3).map((text, idx) => ({
    id: `${pollCounter}-${idx}`,
    text,
    time: new Date(Date.now() - idx * 18000).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }));

  const tableStatuses = sessions.map((session) => {
    const roundNumber = Math.floor(Math.random() * 6) + 1;
    const statusLabel =
      session.availableSeats === 0
        ? 'Table Full • In Progress'
        : session.reservedSeats > 0
          ? `Round ${roundNumber} • ${session.availableSeats} seat(s) open`
          : `Recruiting Players • ${session.availableSeats} seat(s) open`;

    return {
      id: session.id,
      title: session.title,
      category: session.category,
      host: session.host,
      room: session.room,
      schedule: session.schedule,
      maxSeats: session.maxSeats,
      reservedSeats: session.reservedSeats,
      availableSeats: session.availableSeats,
      statusLabel
    };
  });

  return {
    pollNumber: pollCounter,
    timestamp: new Date().toISOString(),
    metrics: {
      activePlayersInHall,
      totalReservedSeats: totalReserved,
      totalCapacity: totalSeats,
      diceRollsThisHour,
      coffeeCupsLeft,
      currentVibe
    },
    tables: tableStatuses,
    liveFeed,
    recentRegistrationsCount: registrations.length
  };
}

module.exports = {
  getLiveClubPulse
};
