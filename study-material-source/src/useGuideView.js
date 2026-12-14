import { useEffect, useState } from "react";

const readLocation = () => new URLSearchParams(window.location.search);

export default function useGuideView(guide) {
  const [params, setParams] = useState(readLocation);
  useEffect(() => {
    const restore = () => setParams(readLocation());
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  function navigate(changes, replace = false) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(changes)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href === window.location.href) return;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    setParams(url.searchParams);
  }

  const tab = params.get("tab");
  const unitId = guide.unitByLegacyTab?.[tab] ?? params.get("unit");
  const unit = guide.units.find((item) => item.id === unitId) ?? guide.units[0];
  const mode = unit.modes.find((item) => item.id === tab) ?? unit.modes[0];
  const filter = unit.dayFilter;
  const days = filter?.excludedModes?.includes(mode.id) ? undefined : filter?.days;
  const requestedDay = params.get("day");
  const day = days?.includes(requestedDay) ? requestedDay : "all";
  const matchesDay = (card) => day === "all" || card.days.includes(day);
  const filterCategories = filter?.categoryByDay && day !== "all";
  const pages = filterCategories ? mode.pages.filter((page) => page.cards.some(matchesDay)) : mode.pages;
  const page = pages.find((page) => page.category === params.get("category")) ?? pages[0];
  const query = params.get("q") ?? "";
  const searching = Boolean(query.trim());

  return {
    unit, mode, days, day, pages, category: page?.category ?? "", query, searching,
    cards: searching ? guide.search(query) : (page?.cards ?? []).filter(matchesDay),
    emptyMessage: searching ? "No results." : filterCategories ? "No content for this day." : "",
    selectUnit(next) {
      const keepMode = !guide.resetModeOnUnitChange && next.modes.some((item) => item.id === mode.id && item.pages.length);
      navigate({ unit: next.id, tab: keepMode ? mode.id : null, day: null, category: null, q: null });
    },
    selectMode(next) { navigate({ tab: next.id, day: null, category: null }); },
    selectDay(id) { navigate({ day: id === "all" ? null : id, category: filter?.categoryByDay?.[id] ?? page?.category }); },
    selectCategory(category) { navigate({ category }); },
    setQuery(q) { navigate({ q }, true); },
  };
}
