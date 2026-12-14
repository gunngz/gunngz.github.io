import React, { useState } from "react";
import axes from "../content/interactive/axes.json";
import ChoiceButtons from "./ChoiceButtons.jsx";
import MathContent from "./MathContent.jsx";
import { templateMarkdown } from "./template-format.js";

export default function TemplateCard({ card, blurControl, blurred, query, axis, onAxisChange }) {
  const config = card.template;
  const [selected, setSelected] = useState(config.defaultSelection ?? null);
  const choice = config.choices.find((item) => item.id === selected);

  function selectExample(id) {
    setSelected(id === selected && config.allowEmptySelection !== false ? null : id);
  }

  return (
    <article className={`study-card study-card--chemistry study-card--template-picker${blurred ? " is-blurred" : ""}`}>
      <div className="question-side template-heading-row">
        <h3>{card.title}</h3>
        <ChoiceButtons
          className="template-example-buttons"
          choices={config.choices}
          selected={selected}
          onSelect={selectExample}
          label={config.groupLabel}
        />
      </div>
      <div className="answer-side">
        {blurControl}
        {config.hasAxis && (
          <ChoiceButtons choices={axes} selected={axis} onSelect={onAxisChange} label="Choose the template horizontal axis" />
        )}
        <MathContent value={templateMarkdown(config, choice, axis)} query={query} />
      </div>
    </article>
  );
}
