const liveService = require('../services/liveService');

function getPulse(req, res) {
  const pulseData = liveService.getLiveClubPulse();
  res.json({
    success: true,
    data: pulseData
  });
}

module.exports = {
  getPulse
};
