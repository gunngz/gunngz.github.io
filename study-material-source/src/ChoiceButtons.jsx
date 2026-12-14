import React from "react";

export default function ChoiceButtons({ choices, selected, onSelect, label, className = "z-curve-controls" }) {
  return (
    <div className={className} role="group" aria-label={label}>
      {choices.map(({ id, label }) => (
        <button key={id} type="button" className="nav-button" aria-pressed={selected === id} onClick={() => onSelect(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}
