function calculateDynamicPrice({ trainer, client, matchScore }) {
  const utilization = trainer.bookedSessionsThisWeek / trainer.weeklyCapacity;
  const demandMultiplier = 1 + Math.max(0, utilization - 0.6) * 0.5;
  const premiumMultiplier = matchScore >= 85 ? 1.05 : 1;
  const loyaltyAdjustment = client.membershipTier === "premium" ? 0.92 : 1;

  const rawPrice = trainer.basePrice * demandMultiplier * premiumMultiplier * loyaltyAdjustment;
  const finalPrice = Math.round(rawPrice);

  return {
    basePrice: trainer.basePrice,
    demandLevel: utilization >= 0.85 ? "high" : utilization >= 0.65 ? "medium" : "steady",
    utilization: Number((utilization * 100).toFixed(1)),
    finalPrice,
    explanation: `Base $${trainer.basePrice}, adjusted for ${Math.round(utilization * 100)}% trainer utilization and ${client.membershipTier} membership.`,
  };
}

module.exports = {
  calculateDynamicPrice,
};
