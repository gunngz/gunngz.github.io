const reactionDirections = [
  { id: "exothermic", label: "Exothermic", values: {
    temperature: "warms",
    solutionHeat: "gains",
    processHeat: "releases",
    sign: "negative",
    level: "lower",
    bondChange: "released when bonds form",
    direction: "exothermic",
  } },
  { id: "endothermic", label: "Endothermic", values: {
    temperature: "cools",
    solutionHeat: "loses",
    processHeat: "absorbs",
    sign: "positive",
    level: "higher",
    bondChange: "absorbed when bonds break",
    direction: "endothermic",
  } },
];

const reactionDirectionPicker = {
  choices: reactionDirections,
  defaultSelection: "exothermic",
  allowEmptySelection: false,
  groupLabel: "Reaction direction",
};

export const heatDirectionTemplate = {
  ...reactionDirectionPicker,
  frames: [
    "The surrounding solution [temperature], so it [solutionHeat] heat.",
    "The process [processHeat] heat because the process and surroundings have opposite heat signs.",
    String.raw`At constant pressure, the process is [direction] and its \(\Delta H\) is [sign].`,
  ],
};

export const reactionEnthalpyTemplate = {
  ...reactionDirectionPicker,
  frames: [
    "The products are at a [level] enthalpy than the reactants.",
    String.raw`Therefore \(\Delta H_{\mathrm{rxn}}\) is [sign], and the system [processHeat] heat at constant pressure.`,
  ],
};

export const bondEnthalpyTemplate = {
  ...reactionDirectionPicker,
  frames: [
    "Breaking the reactant bonds ==absorbs energy==. Forming the product bonds ==releases energy==.",
    "More energy is [bondChange]. The net reaction is [direction].",
  ],
  note: "Count each changed bond using the balanced coefficients. Bonds that occur in the same quantity on both sides cancel.",
};
