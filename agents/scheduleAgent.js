const TIME_SLOTS = {
  Monday: "6:30 PM",
  Tuesday: "7:00 AM",
  Wednesday: "6:30 PM",
  Thursday: "7:00 AM",
  Friday: "5:30 PM",
  Saturday: "9:00 AM",
  Sunday: "10:00 AM",
};

const GOAL_CONFIG = {
  strength: { sessionsPerWeek: 3, focus: "compound strength" },
  weight_loss: { sessionsPerWeek: 4, focus: "fat-loss conditioning" },
  mobility: { sessionsPerWeek: 2, focus: "mobility and recovery" },
  athletic_performance: { sessionsPerWeek: 3, focus: "power and agility" },
};

function buildWorkoutSchedule({ trainer, client }) {
  const config = GOAL_CONFIG[client.goal] || GOAL_CONFIG.strength;
  const sharedDays = trainer.availability.filter((day) => client.availability.includes(day));
  const selectedDays = sharedDays.slice(0, config.sessionsPerWeek);

  const sessions = selectedDays.map((day, index) => ({
    sessionNumber: index + 1,
    day,
    time: TIME_SLOTS[day],
    focus:
      index === 0
        ? `${config.focus} assessment`
        : `${config.focus} progression`,
    durationMinutes: client.goal === "weight_loss" ? 60 : 75,
  }));

  return {
    sessions,
    frequency: `${sessions.length} sessions this week`,
    notes:
      sessions.length >= config.sessionsPerWeek
        ? "Client and trainer availability supports the target cadence."
        : "Availability is constrained, so the plan uses the best available overlap.",
  };
}

module.exports = {
  buildWorkoutSchedule,
};
