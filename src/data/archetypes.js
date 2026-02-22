export const archetypes = [
  { id: "steady-nerve", name: "The Steady Nerve" },
  { id: "social-spark", name: "The Social Spark" },
  { id: "driven-learner", name: "The Driven Learner" },
  { id: "rocket", name: "The Rocket" },
  { id: "scholar", name: "The Scholar" },
  { id: "connoisseur", name: "The Connoisseur" },
  { id: "soft-heart", name: "The Soft Heart" },
  { id: "watchful", name: "The Watchful One" },
  { id: "busy-bee", name: "The Busy Bee" },
  { id: "balanced", name: "The Balanced Companion" }
];

export function pickArchetype(s) {
  const SC = s.socialCharm;
  const HR = s.heartfeltResilience;
  const VQ = s.vitalityQuotient;
  const MA = s.mentalAcumen;
  const DM = s.desireMatrix;

  if (HR <= 35 && VQ >= 65) return { id: "busy-bee", name: "The Busy Bee" };
  if (HR <= 35) return { id: "soft-heart", name: "The Soft Heart" };
  if (VQ >= 80 && DM >= 65) return { id: "rocket", name: "The Rocket" };
  if (MA >= 80 && HR >= 55) return { id: "scholar", name: "The Scholar" };
  if (SC >= 80 && HR >= 60) return { id: "social-spark", name: "The Social Spark" };
  if (DM >= 80 && MA >= 60) return { id: "connoisseur", name: "The Connoisseur" };
  if (MA >= 70 && DM >= 55 && VQ >= 55) return { id: "driven-learner", name: "The Driven Learner" };
  if (SC <= 40 && HR >= 60) return { id: "watchful", name: "The Watchful One" };
  if (HR >= 75 && VQ <= 55) return { id: "steady-nerve", name: "The Steady Nerve" };

  return { id: "balanced", name: "The Balanced Companion" };
}
