const clubSessions = require('../config/clubSessions');

const ALLOWED_EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'veteran'];
const NAME_REGEX = /^[a-zA-Zа-яА-ЯёЁ\s'-]{2,50}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MEMBER_CODE_REGEX = /^CLUB-\d{4}$/i;

function validateRegistrationPayload(payload) {
  const errors = {};
  const data = payload && typeof payload === 'object' ? payload : {};

  const fullName = typeof data.fullName === 'string' ? data.fullName.trim() : '';
  if (!fullName) {
    errors.fullName = 'Participant name is required.';
  } else if (!NAME_REGEX.test(fullName)) {
    errors.fullName = 'Name must be 2–50 characters and contain only letters, spaces, apostrophes, or hyphens.';
  }

  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid email address (e.g., player@club.org).';
  }

  const memberCode = typeof data.memberCode === 'string' ? data.memberCode.trim().toUpperCase() : '';
  if (!memberCode) {
    errors.memberCode = 'Club Member Pass ID is required.';
  } else if (!MEMBER_CODE_REGEX.test(memberCode)) {
    errors.memberCode = 'Pass ID must match format CLUB-XXXX (e.g., CLUB-2026).';
  }

  const sessionId = typeof data.sessionId === 'string' ? data.sessionId.trim() : '';
  const matchedSession = clubSessions.find((s) => s.id === sessionId);
  if (!sessionId) {
    errors.sessionId = 'Please select a club session or game table.';
  } else if (!matchedSession) {
    errors.sessionId = 'Selected club session does not exist.';
  }

  const seatsCount = Number(data.seatsCount);
  if (data.seatsCount === undefined || data.seatsCount === null || data.seatsCount === '') {
    errors.seatsCount = 'Number of seats is required.';
  } else if (!Number.isInteger(seatsCount) || seatsCount < 1 || seatsCount > 4) {
    errors.seatsCount = 'You can reserve between 1 and 4 seats per registration.';
  }

  const experienceLevel = typeof data.experienceLevel === 'string' ? data.experienceLevel.trim().toLowerCase() : '';
  if (!ALLOWED_EXPERIENCE_LEVELS.includes(experienceLevel)) {
    errors.experienceLevel = 'Please choose a valid experience level (beginner, intermediate, or veteran).';
  }

  const agreedToRules = data.agreedToRules === true || data.agreedToRules === 'true' || data.agreedToRules === 'on';
  if (!agreedToRules) {
    errors.agreedToRules = 'You must agree to the club table etiquette and rules.';
  }

  const notes = typeof data.notes === 'string' ? data.notes.trim().slice(0, 200) : '';

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    sanitized: {
      fullName,
      email,
      memberCode,
      sessionId,
      seatsCount,
      experienceLevel,
      agreedToRules,
      notes
    }
  };
}

module.exports = {
  validateRegistrationPayload,
  NAME_REGEX,
  EMAIL_REGEX,
  MEMBER_CODE_REGEX
};
