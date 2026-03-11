import { quiz } from "../data/quiz.js";

const TRAIT_KEYS = ["socialCharm", "heartfeltResilience", "vitalityQuotient", "mentalAcumen", "desireMatrix"];

export function emptyRaw() {
  return Object.fromEntries(TRAIT_KEYS.map((k) => [k, 0]));
}

export function addWeights(raw, w) {
  const next = { ...raw };
  for (const [k, v] of Object.entries(w || {})) next[k] = (next[k] ?? 0) + v;
  return next;
}

export function computeBounds() {
  const min = emptyRaw();
  const max = emptyRaw();

  for (const q of quiz) {
    const candidateWeights = [];

    if (q.type === "mcq") candidateWeights.push(...q.options.map((o) => o.w || {}));
    if (q.type === "yesno") candidateWeights.push(q.yes || {}, q.no || {});
    if (q.type === "image") candidateWeights.push(...q.choices.map((c) => c.w || {}));

    if (q.type === "slider") {
      candidateWeights.push(q.sliderMap(0), q.sliderMap(100));
    }

    if (q.type === "swipe") {
      for (const card of q.cards) {
        const rightW = card.rightW || {};
        const leftW = card.leftW || {};
        for (const key of TRAIT_KEYS) {
          const rVal = Number(rightW[key] ?? 0);
          const lVal = Number(leftW[key] ?? 0);
          min[key] += Math.min(rVal, lVal);
          max[key] += Math.max(rVal, lVal);
        }
      }
      continue;
    }

    for (const key of TRAIT_KEYS) {
      const values = candidateWeights.map((w) => Number(w?.[key] ?? 0));
      const qMin = Math.min(...values);
      const qMax = Math.max(...values);
      min[key] += qMin;
      max[key] += qMax;
    }
  }

  return { min, max };
}

export function normalize(raw) {
  const { min, max } = computeBounds();

  const out = {};
  for (const key of Object.keys(raw)) {
    const lo = min[key];
    const hi = max[key];
    const v = raw[key];

    if (hi === lo) out[key] = 50;
    else out[key] = Math.round(((v - lo) / (hi - lo)) * 100);
  }
  return out;
}
