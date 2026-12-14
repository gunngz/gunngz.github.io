function fillFrames(frames, values = {}) {
  return frames.map((frame) => frame.replace(/\[([^\]]+)\]/g, (slot, key) =>
    values[key] === undefined ? `**${slot}**` : `==${values[key]}==`
  ));
}

export function templateMarkdown(config, choice, axis = "speed") {
  const values = choice?.axes ? choice.axes[axis] : choice?.values;
  const sentences = !choice && config.guide ? config.guide : fillFrames(config.frames, values);
  const sections = [];

  if (config.rows) {
    const rows = config.rows.map((row, index) => `| ${row} | ${sentences[index]} |`);
    sections.push(`**${config.flow}**`, ["| Step | Answer template |", "| --- | --- |", ...rows].join("\n"));
  } else {
    sections.push(sentences.map((sentence) => `- ${sentence}`).join("\n"));
  }

  if (config.extraFrames) sections.push(...fillFrames(config.extraFrames, values));
  if (choice?.equations?.length) sections.push("**Relations**", choice.equations.join("\n"));
  if (config.note) sections.push(`Key idea: ${config.note}`);
  return sections.join("\n\n");
}

export function templateSearchText(config) {
  const choices = config.choices.flatMap((choice) => [
    choice.label,
    ...(choice.equations ?? []),
    ...Object.values(choice.values ?? {}),
    ...Object.values(choice.axes ?? {}).flatMap(Object.values),
  ]);
  return [config.flow, ...config.frames, ...(config.guide ?? []), ...(config.extraFrames ?? []), config.note ?? "", ...choices].join(" ");
}
