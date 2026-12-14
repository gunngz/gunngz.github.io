import React, { useEffect, useRef, useState } from "react";
import axes from "../content/interactive/axes.json";
import GuideNavigation from "./GuideNavigation.jsx";
import StudyCard, { BlurButton } from "./StudyCard.jsx";
import { observeMath } from "./mathJax.js";
import useGuideView from "./useGuideView.js";

export default function App({ guide }) {
  const view = useGuideView(guide);
  const { unit, mode, day, category, query, searching, cards } = view;
  const [axis, setAxis] = useState(axes[0].id);
  const [sidebarOpen, setSidebarOpen] = useState(Boolean(guide.openSidebarOnLoad));
  const [blurredIds, setBlurredIds] = useState(() => new Set());
  const contentRef = useRef(null);

  const allBlurred = cards.length > 0 && cards.every(({ id }) => blurredIds.has(id));
  const showHeading = searching || guide.showSectionHeading !== false;
  const canBlurAll = cards.length > 0 && (searching ? guide.bulkBlurInSearch !== false : showHeading);
  const sectionHeading = searching ? "Search results" : category;

  useEffect(() => {
    document.title = `${unit.heading} Study Guide`;
  }, [unit.heading]);

  useEffect(() => observeMath(contentRef.current), [unit, mode, day, category, query]);

  function setAnswersBlurred(ids, blurred) {
    setBlurredIds((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (blurred) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  function selectUnit(nextUnit) {
    view.selectUnit(nextUnit);
    if (window.matchMedia("(max-width: 1486px)").matches) setSidebarOpen(false);
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <div className="title-row"><h1>{unit.heading}</h1></div>
        </div>
      </header>

      <GuideNavigation
        navigationStyle={guide.navigationStyle}
        showSidebarToggle={guide.units.length > 1}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((open) => !open)}
        view={view}
      />

      {sidebarOpen && (
        <button className="sidebar-backdrop" type="button" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)} />
      )}
      <div className={`page-layout${sidebarOpen ? " has-sidebar" : ""}`}>
        {sidebarOpen && (
          <aside className="sidebar" aria-label="Study units">
            <p className="sidebar-label">Units</p>
            {guide.units.map((item) => (
              <button key={item.id} className="unit-link" type="button" aria-current={unit.id === item.id ? "page" : undefined} onClick={() => selectUnit(item)}>
                {item.title}
              </button>
            ))}
          </aside>
        )}
        <main className="content-main" ref={contentRef}>
          <section aria-label={sectionHeading}>
            {showHeading && (
              <div className="section-heading-row">
                <h2 className="section-heading">{sectionHeading}</h2>
                {searching && <span className="result-count" role="status" aria-live="polite">{cards.length}</span>}
                {canBlurAll && (
                  <BlurButton
                    className="bulk-blur-button"
                    blurred={allBlurred}
                    onClick={() => setAnswersBlurred(cards.map(({ id }) => id), !allBlurred)}
                    all
                  />
                )}
              </div>
            )}
            {cards.length > 0 ? (
              <div className="card-list">
                {cards.map((card) => (
                  <StudyCard
                    key={card.id}
                    card={card}
                    blurred={blurredIds.has(card.id)}
                    onToggleBlur={() => setAnswersBlurred([card.id], !blurredIds.has(card.id))}
                    query={query}
                    cardStyle={guide.cardStyle ?? unit.cardStyle}
                    workedExamples={unit.workedExamples}
                    axis={axis}
                    onAxisChange={setAxis}
                  />
                ))}
              </div>
            ) : view.emptyMessage && <p className="empty-state">{view.emptyMessage}</p>}
          </section>
        </main>
      </div>
    </div>
  );
}
