let queue = Promise.resolve();

export function typesetMath(root, isActive = () => true) {
  queue = queue.then(async () => {
    const mathJax = window.MathJax;
    if (!root?.isConnected || !isActive() || !mathJax?.typesetPromise) return;
    await mathJax.startup?.promise;
    if (!root.isConnected || !isActive()) return;
    const formulas = [...root.querySelectorAll(".math")].filter((span) => !span.querySelector("mjx-container"));
    if (formulas.length) await mathJax.typesetPromise(formulas);
  }).catch(() => {});
  return queue;
}

export function observeMath(root) {
  let active = true;
  const update = () => typesetMath(root, () => active);
  window.addEventListener("mathjax-ready", update);
  update();

  return () => {
    active = false;
    window.removeEventListener("mathjax-ready", update);
    window.MathJax?.typesetClear?.([root]);
  };
}
