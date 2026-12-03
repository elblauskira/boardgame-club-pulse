const registrationRepository = require('../repositories/registrationRepository');
const { validateRegistrationPayload } = require('../validators/registrationValidator');

function listRegistrationsAndSessions() {
  return {
    sessions: registrationRepository.getAllSessionsWithAvailability(),
    registrations: registrationRepository.getAllRegistrations()
  };
}

function createRegistration(rawPayload) {
  const { isValid, errors, sanitized } = validateRegistrationPayload(rawPayload);

  if (!isValid) {
    const error = new Error('Validation failed on server.');
    error.status = 400;
    error.errors = errors;
    throw error;
  }

  const session = registrationRepository.findSessionById(sanitized.sessionId);
  const reservedSeats = registrationRepository.getReservedSeatsForSession(session.id);
  const availableSeats = session.maxSeats - reservedSeats;

  if (sanitized.seatsCount > availableSeats) {
    const error = new Error(
      availableSeats === 0
        ? `Sorry, "${session.title}" is completely full.`
        : `Only ${availableSeats} seat(s) left for "${session.title}".`
    );
    error.status = 409;
    error.errors = {
      seatsCount: `Only ${availableSeats} seat(s) available for this session.`
    };
    throw error;
  }

  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const confirmationCode = `CLUB-RES-${randomSuffix}`;

  const newRecord = {
    confirmationCode,
    fullName: sanitized.fullName,
    email: sanitized.email,
    memberCode: sanitized.memberCode,
    sessionId: session.id,
    sessionTitle: session.title,
    seatsCount: sanitized.seatsCount,
    experienceLevel: sanitized.experienceLevel,
    notes: sanitized.notes,
    createdAt: new Date().toISOString()
  };

  registrationRepository.addRegistration(newRecord);

  return {
    registration: newRecord,
    updatedSessions: registrationRepository.getAllSessionsWithAvailability()
  };
}

module.exports = {
  listRegistrationsAndSessions,
  createRegistration
};
