const clubSessions = require('../config/clubSessions');

const initialRegistrations = [
  {
    confirmationCode: 'CLUB-RES-101',
    fullName: 'Daniela Lindqvist',
    email: 'daniela.l@example.com',
    memberCode: 'CLUB-2048',
    sessionId: 'dnd-ravenloft',
    sessionTitle: 'D&D 5e: Shadows of Ravenloft',
    seatsCount: 2,
    experienceLevel: 'intermediate',
    notes: 'Bringing my own dice set.',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString()
  },
  {
    confirmationCode: 'CLUB-RES-102',
    fullName: 'Tomasz Zielinski',
    email: 't.zielinski@example.com',
    memberCode: 'CLUB-5120',
    sessionId: 'catan-league',
    sessionTitle: 'Catan: Seafarers Club League',
    seatsCount: 3,
    experienceLevel: 'veteran',
    notes: '',
    createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString()
  }
];

let registrations = initialRegistrations.map((item) => ({ ...item }));

function getAllRegistrations() {
  return [...registrations].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function getRegistrationsBySession(sessionId) {
  return registrations.filter((r) => r.sessionId === sessionId);
}

function getReservedSeatsForSession(sessionId) {
  return registrations
    .filter((r) => r.sessionId === sessionId)
    .reduce((sum, r) => sum + r.seatsCount, 0);
}

function addRegistration(registration) {
  registrations.push(registration);
  return registration;
}

function findSessionById(sessionId) {
  return clubSessions.find((s) => s.id === sessionId) || null;
}

function getAllSessionsWithAvailability() {
  return clubSessions.map((session) => {
    const reservedSeats = getReservedSeatsForSession(session.id);
    const availableSeats = Math.max(0, session.maxSeats - reservedSeats);
    return {
      ...session,
      reservedSeats,
      availableSeats
    };
  });
}

function resetRepository() {
  registrations = initialRegistrations.map((item) => ({ ...item }));
}

module.exports = {
  getAllRegistrations,
  getRegistrationsBySession,
  getReservedSeatsForSession,
  addRegistration,
  findSessionById,
  getAllSessionsWithAvailability,
  resetRepository
};
