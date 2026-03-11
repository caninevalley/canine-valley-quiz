import React, { useState, useRef, useMemo } from "react";
import TinderCard from "react-tinder-card";

export default function SwipeQuestion({ question, onComplete }) {
  const cards = question.cards;
  const total = cards.length;
  const [currentIndex, setCurrentIndex] = useState(total - 1);
  const [swipeResults, setSwipeResults] = useState([]);
  const [lastDirection, setLastDirection] = useState(null);
  const childRefs = useMemo(
    () => Array.from({ length: total }, () => React.createRef()),
    [total]
  );

  function onSwipe(direction, index) {
    const isRight = direction === "right";
    const card = cards[index];
    const w = isRight ? card.rightW : (card.leftW || {});

    setLastDirection(direction);
    setSwipeResults((prev) => {
      const next = [...prev, { index, direction, w }];
      if (next.length === total) {
        const combined = {};
        for (const r of next) {
          for (const [k, v] of Object.entries(r.w)) {
            combined[k] = (combined[k] || 0) + v;
          }
        }
        setTimeout(() => onComplete(combined), 400);
      }
      return next;
    });
  }

  function onCardLeftScreen(index) {
    setCurrentIndex((prev) => Math.min(prev, index - 1));
  }

  const remaining = total - swipeResults.length;

  return (
    <div className="swipeWrap">
      <div className="swipeHint">
        Swipe <span className="swipeRight">right = yes</span> · <span className="swipeLeft">left = nope</span>
      </div>

      <div className="swipeArea">
        {cards.map((card, index) => (
          <TinderCard
            ref={childRefs[index]}
            key={index}
            onSwipe={(dir) => onSwipe(dir, index)}
            onCardLeftScreen={() => onCardLeftScreen(index)}
            preventSwipe={["up", "down"]}
            swipeRequirementType="position"
            swipeThreshold={80}
            className="swipeCardOuter"
          >
            <div className="swipeCard">
              <div className="swipeEmoji">{card.emoji}</div>
              <div className="swipeText">{card.text}</div>
              <div className="swipeArrows">
                <span className="swipeLeft">✕ Nope</span>
                <span className="swipeRight">✓ Match</span>
              </div>
            </div>
          </TinderCard>
        ))}

        {lastDirection && remaining > 0 && (
          <div className="swipeFeedback" key={swipeResults.length}>
            {lastDirection === "right" ? (
              <span className="feedbackRight">✓</span>
            ) : (
              <span className="feedbackLeft">✕</span>
            )}
          </div>
        )}
      </div>

      <div className="swipeCounter">
        {remaining > 0 ? `${remaining} card${remaining === 1 ? "" : "s"} left` : "All done!"}
      </div>
    </div>
  );
}
