import React from "react";

function SearchIcon() {
  return (
    <svg className="icon search-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 5 5" />
    </svg>
  );
}

function MenuIcon({ open }) {
  return (
    <svg className="icon menu-icon" viewBox="0 0 24 24" aria-hidden="true">
      {open ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17" />}
    </svg>
  );
}

export default function GuideNavigation({
  navigationStyle, showSidebarToggle, sidebarOpen, onToggleSidebar,
  view,
}) {
  const { unit, mode, day, days, pages, category, query } = view;
  const sidebarLabel = sidebarOpen ? "Close sidebar" : "Open sidebar";
  const classes = navigationStyle ? `primary-nav primary-nav--${navigationStyle}` : "primary-nav";

  return (
    <div className="sticky-navigation">
      <div className="sticky-navigation-inner">
        <nav className={classes} aria-label="Study controls">
          <div className="mode-nav" role="group" aria-label="Content type">
            {showSidebarToggle && (
              <button
                className="icon-button sidebar-toggle"
                type="button"
                aria-label={sidebarLabel}
                aria-expanded={sidebarOpen}
                title={sidebarLabel}
                onClick={onToggleSidebar}
              >
                <MenuIcon open={sidebarOpen} />
              </button>
            )}
            {!unit.hideModeControls && (
              unit.singleModeLabel ? <span className="nav-section-label">{mode.label}</span> : unit.modes.map((item) => (
                <button key={item.id} className="nav-button mode-button" type="button" aria-pressed={mode.id === item.id} onClick={() => view.selectMode(item)}>
                  {item.label}
                </button>
              ))
            )}
          </div>
          {days ? (
            <div className="day-nav-scroll" aria-label="Study day">
              <div className="day-nav">
                {["all", ...days].map((id) => (
                  <button key={id} className="nav-button day-button" type="button" aria-pressed={day === id} onClick={() => view.selectDay(id)}>
                    {id === "all" ? "All days" : `Day ${id}`}
                  </button>
                ))}
              </div>
            </div>
          ) : <div className="nav-spacer" />}
          <label className="search-row" role="search">
            <SearchIcon />
            <span className="sr-only">Search all study content</span>
            <input
              value={query}
              onChange={(event) => view.setQuery(event.target.value)}
              type="search"
              inputMode="search"
              autoComplete="off"
              placeholder="Search all study content"
            />
            {query && <button className="search-clear" type="button" aria-label="Clear search" title="Clear search" onClick={() => view.setQuery("")}>×</button>}
          </label>
        </nav>
        {!view.searching && pages.length > 1 && (
          <nav className="category-nav" aria-label="Study categories">
            {pages.map((page) => (
              <button
                key={page.category}
                className="nav-button category-button"
                type="button"
                aria-pressed={category === page.category}
                onClick={() => view.selectCategory(page.category)}
              >
                {page.category}
              </button>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
