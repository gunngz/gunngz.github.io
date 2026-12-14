import React, { useState } from "react";
import axes from "../content/interactive/axes.json";
import ChoiceButtons from "./ChoiceButtons.jsx";
import MathContent from "./MathContent.jsx";

const diagramRoot = "../content/interactive/diagrams/";
const svgFiles = import.meta.glob("../content/interactive/diagrams/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

export default function InteractiveDiagram({ config, axis, onAxisChange }) {
  const [selected, setSelected] = useState(config.choices[0].id);
  const image = config.imagesByAxis?.[axis] ?? config.image;
  return (
    <div className={`answer-content ${config.className}`} {...{ [config.selectionAttribute]: selected }}>
      {config.imagesByAxis && (
        <ChoiceButtons choices={axes} selected={axis} onSelect={onAxisChange} label="Choose the horizontal axis" />
      )}
      <ChoiceButtons choices={config.choices} selected={selected} onSelect={setSelected} label={config.groupLabel} />
      {config.formula && <MathContent value={config.formula} className="z-curve-formula" />}
      <div className="z-curves-svg" dangerouslySetInnerHTML={{ __html: svgFiles[diagramRoot + image] }} />
    </div>
  );
}
