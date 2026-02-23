import React, { useEffect, useMemo, useRef, useState } from "react";
import { quiz, TRAITS } from "./data/quiz.js";
import { emptyRaw, addWeights, normalize } from "./lib/scoring.js";
import { pickArchetype } from "./data/archetypes.js";
import { courses, recommendCourseIds } from "./data/courses.js";

function traitLabel(id) {
  return TRAITS.find((t) => t.id === id)?.name || id;
}

const TRAIT_COLORS = {
  socialCharm: { bar: "#f59e0b", pill: "bg-amber" },
  heartfeltResilience: { bar: "#14b8a6", pill: "bg-teal" },
  vitalityQuotient: { bar: "#f97316", pill: "bg-orange" },
  mentalAcumen: { bar: "#6366f1", pill: "bg-indigo" },
  desireMatrix: { bar: "#ec4899", pill: "bg-pink" },
};

function Topbar() {
  return (
    <div className="topbar">
      <div className="brand">
        <div className="brandMark" />
        <div className="brandText">
          <strong>Canine Valley</strong>
          <span>Personality Quiz</span>
        </div>
      </div>
      <div className="kicker">v1</div>
    </div>
  );
}

function Progress({ current, total }) {
  const pct = Math.round((current / total) * 100);
  return (
    <div>
      <div className="progressRow">
        <span>Question {current + 1} / {total}</span>
        <span>{pct}%</span>
      </div>
      <div className="progressBar">
        <div className="progressFill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function ScoreCard({ k, v }) {
  return (
    <div className="score">
      <div className="scoreLabel">{traitLabel(k)}</div>
      <div className="scoreValue">{v}%</div>
      <div className="meter">
        <div className="meterFill" style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}

function SectionTitle({ title, note }) {
  return (
    <div className="sectionTitle">
      <h2 className="h2">{title}</h2>
      {note ? <div className="h2Note">{note}</div> : null}
    </div>
  );
}

function ConfettiCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#f97316", "#fbbf24", "#14b8a6", "#f472b6", "#818cf8", "#fb923c"];
    const pieces = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      r: Math.random() * 6 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 3,
      vy: Math.random() * 3 + 2,
      rot: Math.random() * 360,
      rotV: (Math.random() - 0.5) * 8,
      opacity: 1,
    }));

    let frame;
    let elapsed = 0;

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      elapsed++;

      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.rotV;
        if (elapsed > 60) p.opacity = Math.max(0, p.opacity - 0.01);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r / 2, -p.r, p.r, p.r * 2);
        ctx.restore();
      }

      if (elapsed < 180) {
        frame = requestAnimationFrame(draw);
      }
    }

    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={canvasRef} className="confettiCanvas" />;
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
      const scores2 = normalize(raw);
      setResult({
        scores: scores2,
        archetype: pickArchetype(scores2),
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
      <div className="resultsPage">
        <ConfettiCanvas />

        {/* Hero section */}
        <div className="heroSection fadeInUp">
          <div className="heroPaw">🐾</div>
          <h1 className="heroHeading">You're a {archetype.name}!</h1>
          <p className="heroSubtext">{ai.oneLine || archetype.name}</p>
        </div>

        {/* Main result card */}
        <div className="resultCard fadeInUp fadeDelay1">
          <p className="resultSummary">{ai.summary}</p>

          <div className="resultBadgeRow">
            <span className="resultBadge resultBadgeOrange">🐕 {archetype.name}</span>
            <span className="resultBadge resultBadgeTeal">{quiz.length} questions answered</span>
          </div>
        </div>

        {/* Trait breakdown */}
        <div className="resultCard fadeInUp fadeDelay2">
          <h2 className="resultSectionTitle">Trait Breakdown</h2>
          <div className="traitList">
            {Object.entries(scores).map(([k, v]) => (
              <div key={k} className="traitRow">
                <div className="traitHeader">
                  <span className="traitName">{traitLabel(k)}</span>
                  <span className="traitValue">{v}%</span>
                </div>
                <div className="traitBar">
                  <div
                    className="traitBarFill"
                    style={{
                      width: `${v}%`,
                      backgroundColor: TRAIT_COLORS[k]?.bar || "#f59e0b",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths & Watch-outs */}
        <div className="resultCard fadeInUp fadeDelay3">
          <h2 className="resultSectionTitle">💪 Strengths</h2>
          <div className="pillList">
            {(ai.strengths || []).map((x, i) => (
              <span key={i} className="pill pillTeal">{x}</span>
            ))}
          </div>

          <div className="resultDivider" />

          <h2 className="resultSectionTitle">👀 Watch-outs</h2>
          <div className="pillList">
            {(ai.watchouts || []).map((x, i) => (
              <span key={i} className="pill pillOrange">{x}</span>
            ))}
          </div>

          <div className="resultDivider" />

          <h2 className="resultSectionTitle">🎯 Training Priorities</h2>
          <ul className="resultList">
            {(ai.trainingPriorities || []).map((x, i) => <li key={i}>{x}</li>)}
          </ul>
        </div>

        {/* Recommended courses */}
        {recommended.length > 0 && (
          <div className="resultCard fadeInUp fadeDelay4">
            <h2 className="resultSectionTitle">📚 Recommended Courses</h2>
            <div className="resultCourseGrid">
              {recommended.map((c) => {
                const why = (ai.courseReasons || []).find((r) => r.courseId === c.id)?.reason;
                return (
                  <div key={c.id} className="resultCourse">
                    <div className="resultCourseTitle">{c.title}</div>
                    <div className="resultCourseBlurb">{why || c.blurb}</div>
                    <div className="resultCourseCta">View course →</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Share & retake */}
        <div className="resultActions fadeInUp fadeDelay4">
          <button
            className="shareBtn"
            onClick={() => {
              const text = `I'm a ${archetype.name} according to the Canine Valley Quiz! 🐾`;
              if (navigator.share) {
                navigator.share({ title: "My Dog Personality", text }).catch(() => {});
              } else {
                navigator.clipboard.writeText(text).then(() => alert("Copied to clipboard!")).catch(() => {});
              }
            }}
          >
            Share My Result 🐾
          </button>
          <button className="retakeBtn" onClick={() => window.location.reload()}>
            Retake the quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap">
      <Topbar />

      <div className="card">
        <Progress current={step} total={total} />
        <div style={{ marginTop: 14 }}>
          <div className="kicker">Answer honestly</div>
          <h1 className="h1">{q.prompt}</h1>
          <div className="sub">Fast, structured, consistent output.</div>
        </div>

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
          <div className="row" style={{ marginTop: 12 }}>
            <button className={`opt ${answers[q.id] === true ? "optOn" : ""}`} onClick={() => apply(q, true)}>Yes</button>
            <button className={`opt ${answers[q.id] === false ? "optOn" : ""}`} onClick={() => apply(q, false)}>No</button>
          </div>
        )}

        {q.type === "slider" && (
          <div style={{ marginTop: 14 }}>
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
          <div className="imgGrid">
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
          <button className="btnGhost" disabled={step === 0 || loading} onClick={() => setStep((s) => Math.max(0, s - 1))}>
            Back
          </button>

          {step < total - 1 ? (
            <button className="btn" disabled={!answered || loading} onClick={() => setStep((s) => s + 1)}>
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
