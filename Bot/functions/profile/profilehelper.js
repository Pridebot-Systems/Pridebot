const profile = require("./profile.json");
const { badges } = require("../../../Shared");

const badgeMap = Object.fromEntries(
  badges.BADGE_KEYS.map((key) => [key, `${badges.badgeEmoji(key)} `])
);

const stringOptionWithChoices =
  (name, description, choices, required = false) =>
  (option) =>
    option
      .setName(name)
      .setDescription(description)
      .setRequired(required)
      .addChoices(...choices);

const autocompleteOption =
  (name, description, required = false) =>
  (option) =>
    option
      .setName(name)
      .setDescription(description)
      .setRequired(required)
      .setAutocomplete(true);

const CLEAR = { name: "Clear", value: "clear" };
const IDENTITY_OPTIONS = {
  sexuality: profile.sexuality,
  gender: profile.gender,
  other_sexuality: [...profile.sexuality, CLEAR],
  other_gender: [...profile.gender, CLEAR],
};

function searchIdentity(optionName, query) {
  const list = IDENTITY_OPTIONS[optionName] ?? [];
  const q = query.trim().toLowerCase();
  if (!q) return list.slice(0, 25);
  const starts = [];
  const contains = [];
  for (const choice of list) {
    const name = choice.name.toLowerCase();
    if (name.startsWith(q)) starts.push(choice);
    else if (name.includes(q)) contains.push(choice);
  }
  return [...starts, ...contains].slice(0, 25);
}

function resolveIdentity(optionName, input) {
  if (input === null || input === undefined) return null;
  const q = input.trim().toLowerCase();
  const match = (IDENTITY_OPTIONS[optionName] ?? []).find(
    (c) => c.value.toLowerCase() === q || c.name.toLowerCase() === q
  );
  return match ? match.value : undefined;
}

const IDENTITY_LABELS = {
  sexuality: "sexuality",
  other_sexuality: "other sexuality",
  gender: "gender",
  other_gender: "other gender",
};

function invalidIdentityMessage(interaction) {
  for (const [optionName, label] of Object.entries(IDENTITY_LABELS)) {
    const raw = interaction.options.getString(optionName);
    if (raw !== null && resolveIdentity(optionName, raw) === undefined) {
      return `That ${label} isn't one of the options. Pick one of the suggestions that appear as you type.`;
    }
  }
  return null;
}

function combineIdentity(primary, other) {
  return [primary, other].filter(Boolean).join(" / ") || "Not set";
}

module.exports = {
  stringOptionWithChoices,
  autocompleteOption,
  searchIdentity,
  resolveIdentity,
  invalidIdentityMessage,
  combineIdentity,
  sexualityChoices: profile.sexuality,
  romanticChoices: profile.romantic,
  genderChoices: profile.gender,
  pronounChoices: profile.pronouns,
  badgeMap,
};
