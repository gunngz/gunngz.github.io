import React, { useEffect, useRef } from "react";
import { renderMarkdown } from "./renderMarkdown.js";
import { observeMath } from "./mathJax.js";

export default function MathContent({ value, className = "answer-content", query = "" }) {
  const ref = useRef(null);
  useEffect(() => observeMath(ref.current), [value, query]);

  return <div ref={ref} className={className} dangerouslySetInnerHTML={{ __html: renderMarkdown(value, false, query) }} />;
}
