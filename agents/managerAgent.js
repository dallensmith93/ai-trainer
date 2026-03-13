const { findBestTrainerMatch } = require("./matchingAgent");
const { buildWorkoutSchedule } = require("./scheduleAgent");
const { calculateDynamicPrice } = require("./pricingAgent");

function createTrainingPlan({ trainers, clients, clientId }) {
  const client = clients.find((entry) => entry.id === clientId);

  if (!client) {
    return {
      error: `Client ${clientId} was not found.`,
    };
  }

  const match = findBestTrainerMatch({ trainers, client });

  if (!match) {
    return {
      error: `No compatible trainer was found for ${client.name}.`,
      client,
    };
  }

  const pricing = calculateDynamicPrice({
    trainer: match.trainer,
    client,
    matchScore: match.score,
  });

  const schedule = buildWorkoutSchedule({
    trainer: match.trainer,
    client,
  });

  return {
    client,
    trainer: match.trainer,
    match,
    pricing,
    schedule,
    managerSummary: `${match.trainer.name} is the best fit for ${client.name} with a ${match.score}% compatibility score. Suggested intro plan: ${schedule.sessions.length} sessions at $${pricing.finalPrice}/session.`,
  };
}

module.exports = {
  createTrainingPlan,
};
