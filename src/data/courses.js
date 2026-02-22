export const courses = [
  { id: "calm-foundations", title: "Calm Foundations", blurb: "Neutrality, recovery, decompression, real-world composure.", url: "/courses/calm-foundations" },
  { id: "confidence-builders", title: "Confidence Builders", blurb: "Build brave behavior without flooding or pressure.", url: "/courses/confidence-builders" },
  { id: "channel-drive", title: "Channel the Drive", blurb: "Impulse control + engagement for high-energy dogs.", url: "/courses/channel-drive" },
  { id: "leash-mastery", title: "Leash Mastery", blurb: "Loose leash walking that holds up in real environments.", url: "/courses/leash-mastery" },
  { id: "focus-games", title: "Focus Games", blurb: "Short sessions that improve attention and response speed.", url: "/courses/focus-games" },
  { id: "social-polish", title: "Social Polish", blurb: "Greeting skills, neutrality, and guest routines.", url: "/courses/social-polish" },
  { id: "enrichment-systems", title: "Enrichment Systems", blurb: "Structured outlets for sniffing, chewing, working, and settling.", url: "/courses/enrichment-systems" },
  { id: "handler-skills", title: "Handler Skills Lab", blurb: "Timing, reinforcement, criteria, troubleshooting.", url: "/courses/handler-skills" }
];

export function recommendCourseIds(scores) {
  const rec = [];

  const SC = scores.socialCharm;
  const HR = scores.heartfeltResilience;
  const VQ = scores.vitalityQuotient;
  const MA = scores.mentalAcumen;
  const DM = scores.desireMatrix;

  if (HR < 45) rec.push("calm-foundations", "confidence-builders");
  if (VQ > 70) rec.push("channel-drive", "enrichment-systems");
  if (SC < 50) rec.push("social-polish");
  if (MA > 65) rec.push("handler-skills", "focus-games");
  if (DM > 70) rec.push("enrichment-systems");

  if (VQ > 60 || DM > 60) rec.push("leash-mastery");

  return [...new Set(rec)].slice(0, 3);
}
