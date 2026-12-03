(function (global) {
  const NAME_REGEX = /^[a-zA-Zа-яА-ЯёЁ\s'-]{2,50}$/;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MEMBER_CODE_REGEX = /^CLUB-\d{4}$/i;

  function validateClientForm(formData) {
    const errors = {};

    const fullName = (formData.fullName || '').trim();
    if (!fullName) {
      errors.fullName = 'Please enter your full name.';
    } else if (!NAME_REGEX.test(fullName)) {
      errors.fullName = 'Name must be 2–50 letters (spaces, hyphens, apostrophes allowed).';
    }

    const email = (formData.email || '').trim();
    if (!email) {
      errors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid email address (e.g., alex@club.org).';
    }

    const memberCode = (formData.memberCode || '').trim();
    if (!memberCode) {
      errors.memberCode = 'Club Member Pass ID is required.';
    } else if (!MEMBER_CODE_REGEX.test(memberCode)) {
      errors.memberCode = 'Pass ID must follow CLUB-XXXX format (e.g., CLUB-2026).';
    }

    if (!formData.sessionId) {
      errors.sessionId = 'Please choose a club session from the list.';
    }

    const seats = Number(formData.seatsCount);
    if (!Number.isInteger(seats) || seats < 1 || seats > 4) {
      errors.seatsCount = 'Seats count must be a whole number from 1 to 4.';
    }

    if (!formData.experienceLevel) {
      errors.experienceLevel = 'Please select your experience level.';
    }

    if (!formData.agreedToRules) {
      errors.agreedToRules = 'Please accept the club rules before registering.';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  global.ClubValidators = {
    validateClientForm
  };
})(window);
