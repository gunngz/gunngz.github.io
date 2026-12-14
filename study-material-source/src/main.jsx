import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { loadGuide } from "./content.js";
import "./style.css";

const root = createRoot(document.getElementById("root"));
loadGuide(window.location.pathname).then(
  (guide) => root.render(<App guide={guide} />),
  () => root.render(<p role="alert">The study guide could not be loaded. <a href="">Reload the page</a></p>),
);
