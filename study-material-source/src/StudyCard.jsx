import React, { lazy, Suspense } from "react";
import { renderMarkdown } from "./renderMarkdown.js";
import TemplateCard from "./TemplateCard.jsx";

const InteractiveDiagram = lazy(() => import("./InteractiveDiagram.jsx"));

function EyeIcon({ crossed = false }) {
  return (
    <svg className="icon eye-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.2 12s3.4-6.2 9.8-6.2 9.8 6.2 9.8 6.2-3.4 6.2-9.8 6.2S2.2 12 2.2 12Z" />
      <circle cx="12" cy="12" r="2.7" />
      {crossed ? <path className="icon-slash" d="M4 4 20 20" /> : null}
    </svg>
  );
}

function PriorityStar({ provisional, high = false }) {
  const label = high ? "High review priority (two stars)" : provisional ? "Review priority (provisional mark)" : "Review priority";
  const stars = high ? [0, 1] : [0];
  return (
    <span className={"priority-star" + (high ? " priority-star--high" : "")} role="img" aria-label={label} title={label}>
      {stars.map((star) => (
        <svg key={star} viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 2.5 2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55-4.76-4.64 6.58-.96Z" />
        </svg>
      ))}
    </span>
  );
}

function RichText({ value, inline = false, query = "", className = "" }) {
  const Tag = inline ? "span" : "div";
  return (
    <Tag
      className={className}
      dangerouslySetInnerHTML={{ __html: renderMarkdown(value, inline, query) }}
    />
  );
}

export function BlurButton({ blurred, className, onClick, all = false }) {
  const label = `${blurred ? "Reveal" : "Blur"} ${all ? "all answers" : "answer"}`;
  return (
    <button
      className={`icon-button ${className}`}
      type="button"
      aria-pressed={all ? undefined : blurred}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <EyeIcon crossed={blurred} />
    </button>
  );
}

export default function StudyCard({ card, blurred, onToggleBlur, query, cardStyle, workedExamples, axis, onAxisChange }) {
  const blurControl = <BlurButton className="card-blur-button" blurred={blurred} onClick={onToggleBlur} />;
  if (card.template) {
    return <TemplateCard card={card} blurControl={blurControl} blurred={blurred} query={query} axis={axis} onAxisChange={onAxisChange} />;
  }

  const classes = [
    "study-card",
    cardStyle && `study-card--${cardStyle}`,
    card.kind === "test-feedback" && cardStyle !== "chemistry" && "study-card--feedback",
    card.question && "study-card--question-answer",
    card.question && workedExamples && "study-card--worked-example",
    card.hasDiagram && "study-card--diagram",
    blurred && "is-blurred",
  ].filter(Boolean).join(" ");

  return (
    <article className={classes}>
      <div className="question-side">
        <h3>
          {card.priority && <PriorityStar provisional={card.priorityProvisional} high={card.priorityHigh} />}
          <RichText value={card.title} inline query={query} />
        </h3>
        {card.question && (
          <div className={`question-layout${card.figure ? " question-layout--figure" : ""}`}>
            <RichText value={card.question} query={query} className="answer-content question-content" />
            {card.figure && (
              <figure className="question-figure">
                <RichText value={card.figure} query={query} className="question-figure-content" />
              </figure>
            )}
          </div>
        )}
      </div>
      {card.choices && (
        <div className="choices-side" role="group" aria-label="Answer choices">
          <RichText value={card.choices} query={query} className="answer-content" />
        </div>
      )}
      <div className="answer-side">
        {blurControl}
        {card.diagram ? (
          <Suspense fallback={<p className="empty-state">Loading diagram…</p>}>
            <InteractiveDiagram config={card.diagram} axis={axis} onAxisChange={onAxisChange} />
          </Suspense>
        ) : <RichText value={card.answer} query={query} className="answer-content" />}
      </div>
    </article>
  );
}
