import React, { useMemo, useState } from "react";
import { quiz, TRAITS } from "./data/quiz.js";
import { emptyRaw, addWeights, normalize } from "./lib/scoring.js";
import { pickArchetype } from "./data/archetypes.js";
import { courses, recommendCourseIds } from "./data/courses.js";

function traitLabel(id) {
  return TRAITS.find((t) => t.id === id)?.name || id;
}

function Progress({ current, total }) {
  const pct = Math.round((current / total) * 100);
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.75 }}>
        <span>Progress</span>
        <span>{pct}%</span>
      </div>
      <div className="bar">
        <div className="barFill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function ScoreCard({ k, v }) {
  return (
    <div className="score">
      <div className="scoreLabel">{traitLabel(k)}</div>
      <div className="scoreValue">{v}%</div>
    </div>
  );
}

export default function App() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [raw, setRaw] = useState(emptyRaw());
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const total = quiz.length;
  const q = quiz[step];

  const answered = useMemo(() => answers[q?.id] !== undefined, [answers, q?.id]);

  function apply(q, value) {
    setAnswers((a) => ({ ...a, [q.id]: value }));

    let w = null;
    if (q.type === "mcq") w = q.options[value]?.w;
    if (q.type === "yesno") w = value ? q.yes : q.no;
    if (q.type === "slider") w = q.sliderMap(Number(value));
    if (q.type === "image") w = q.choices[value]?.w;

    if (w) setRaw((r) => addWeights(r, w));
  }

  async function finish() {
    const scores = normalize(raw);
    const archetype = pickArchetype(scores);
    const recommendedCourseIds = recommendCourseIds(scores);

    const courseCatalog = courses.map((c) => ({ id: c.id, title: c.title, blurb: c.blurb }));

    setLoading(true);
    try {
      const resp = await fetch("/.netlify/functions/result", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scores, archetype, recommendedCourseIds, courseCatalog })
      });

      if (!resp.ok) {
        const t = await resp.text();
        throw new Error(t || "Result request failed");
      }

      const ai = await resp.json();

      const recommended = recommendedCourseIds.map((id) => courses.find((c) => c.id === id)).filter(Boolean);
      setResult({ scores, archetype, recommended, ai });
    } catch (e) {
      setResult({
        scores: normalize(raw),
        archetype: pickArchetype(normalize(raw)),
        recommended: [],
        ai: {
          headline: "Result unavailable",
          oneLine: "Server error.",
          summary: String(e?.message || e),
          strengths: [],
          watchouts: [],
          trainingPriorities: [],
          courseReasons: []
        }
      });
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    const { scores, archetype, recommended, ai } = result;

    return (
      <div className="wrap">
        <div className="card">
          <div className="kicker">Your Profile</div>
          <h1 className="h1">{ai.headline || archetype.name}</h1>
          <div className="sub">{ai.oneLine || archetype.name}</div>
          <p className="p">{ai.summary}</p>
        </div>

        <div className="card">
          <h2 className="h2">Trait Scores</h2>
          <div className="grid">
            {Object.entries(scores).map(([k, v]) => (
              <ScoreCard key={k} k={k} v={v} />
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="h2">Strengths</h2>
          <ul className="list">{(ai.strengths || []).map((x, i) => <li key={i}>{x}</li>)}</ul>

          <h2 className="h2" style={{ marginTop: 16 }}>Watch-outs</h2>
          <ul className="list">{(ai.watchouts || []).map((x, i) => <li key={i}>{x}</li>)}</ul>

          <h2 className="h2" style={{ marginTop: 16 }}>Training Priorities</h2>
          <ul className="list">{(ai.trainingPriorities || []).map((x, i) => <li key={i}>{x}</li>)}</ul>
        </div>

        <div className="card">
          <h2 className="h2">Recommended Courses</h2>
          <div className="grid">
            {recommended.map((c) => {
              const why = (ai.courseReasons || []).find((r) => r.courseId === c.id)?.reason;
              return (
                <div key={c.id} className="course">
                  <div className="courseTitle">{c.title}</div>
                  <div className="courseBlurb">{why || c.blurb}</div>
                </div>
              );
            })}
          </div>
        </div>

        <button className="btn" onClick={() => window.location.reload()}>
          Retake
        </button>
      </div>
    );
  }

  return (
    <div className="wrap">
      <div className="card">
        <Progress current={step} total={total} />
        <div className="kicker">Question {step + 1} / {total}</div>
        <h1 className="h1">{q.prompt}</h1>

        {q.type === "mcq" && (
          <div className="stack">
            {q.options.map((opt, idx) => (
              <button
                key={idx}
                className={`opt ${answers[q.id] === idx ? "optOn" : ""}`}
                onClick={() => apply(q, idx)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {q.type === "yesno" && (
          <div className="row">
            <button className={`opt ${answers[q.id] === true ? "optOn" : ""}`} onClick={() => apply(q, true)}>Yes</button>
            <button className={`opt ${answers[q.id] === false ? "optOn" : ""}`} onClick={() => apply(q, false)}>No</button>
          </div>
        )}

        {q.type === "slider" && (
          <div style={{ marginTop: 12 }}>
            <div className="rowTight">
              <span className="mini">{q.minLabel}</span>
              <span className="mini">{q.maxLabel}</span>
            </div>
            <input
              className="slider"
              type="range"
              min="0"
              max="100"
              value={answers[q.id] ?? 50}
              onChange={(e) => apply(q, e.target.value)}
            />
            <div className="mini">Value: {answers[q.id] ?? 50}</div>
          </div>
        )}

        {q.type === "image" && (
          <div className="imgGrid" style={{ marginTop: 12 }}>
            {q.choices.map((ch, idx) => (
              <button
                key={idx}
                className={`imgChoice ${answers[q.id] === idx ? "imgOn" : ""}`}
                onClick={() => apply(q, idx)}
              >
                <img className="img" src={ch.img} alt={ch.label} />
                <div className="imgLabel">{ch.label}</div>
              </button>
            ))}
          </div>
        )}

        <div className="row" style={{ marginTop: 16 }}>
          <button className="btnGhost" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
            Back
          </button>

          {step < total - 1 ? (
            <button className="btn" disabled={!answered} onClick={() => setStep((s) => s + 1)}>
              Next
            </button>
          ) : (
            <button className="btn" disabled={!answered || loading} onClick={finish}>
              {loading ? "Generating…" : "Finish"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
