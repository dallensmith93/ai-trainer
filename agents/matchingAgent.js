function calculateScore({ trainer, client }) {
  let score = 0;
  const reasons = [];

  if (trainer.specialties.includes(client.goal)) {
    score += 35;
    reasons.push(`Specializes in ${client.goal}`);
  }

  if (trainer.trainingStyles.some((style) => client.preferences.includes(style))) {
    score += 20;
    reasons.push("Training style matches client preference");
  }

  if (trainer.levels.includes(client.experienceLevel)) {
    score += 15;
    reasons.push(`Works well with ${client.experienceLevel} clients`);
  }

  const sharedDays = trainer.availability.filter((day) => client.availability.includes(day));
  score += Math.min(sharedDays.length * 5, 20);
  if (sharedDays.length > 0) {
    reasons.push(`Shared availability on ${sharedDays.join(", ")}`);
  }

  if (trainer.basePrice <= client.budget.maxPrice) {
    score += 10;
    reasons.push("Within budget target");
  }

  score += Math.max(0, 10 - Math.abs(trainer.intensity - client.intensityPreference) * 2);

  return {
    trainer,
    score: Math.min(score, 100),
    reasons,
    sharedDays,
  };
}

function findBestTrainerMatch({ trainers, client }) {
  const rankedMatches = trainers
    .map((trainer) => calculateScore({ trainer, client }))
    .sort((left, right) => right.score - left.score);

  if (rankedMatches.length === 0) {
    return null;
  }

  return {
    ...rankedMatches[0],
    alternatives: rankedMatches.slice(1, 3).map(({ trainer, score }) => ({
      trainerId: trainer.id,
      trainerName: trainer.name,
      score,
    })),
  };
}

module.exports = {
  findBestTrainerMatch,
};
