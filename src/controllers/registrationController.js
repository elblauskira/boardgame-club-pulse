const registrationService = require('../services/registrationService');

function getRegistrations(req, res) {
  const result = registrationService.listRegistrationsAndSessions();
  res.json({
    success: true,
    ...result
  });
}

function postRegistration(req, res, next) {
  try {
    const result = registrationService.createRegistration(req.body);
    res.status(201).json({
      success: true,
      message: `Seat(s) confirmed! Your booking code is ${result.registration.confirmationCode}.`,
      registration: result.registration,
      sessions: result.updatedSessions
    });
  } catch (err) {
    if (err.status === 400 || err.status === 409) {
      return res.status(err.status).json({
        success: false,
        message: err.message,
        errors: err.errors || {}
      });
    }
    return next(err);
  }
}

module.exports = {
  getRegistrations,
  postRegistration
};
