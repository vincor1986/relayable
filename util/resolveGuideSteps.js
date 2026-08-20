import isUrl from "is-url";

import formatListString from "@/util/formatListString";
import { URL_REGEX, VARIABLE_REGEX } from "@/util/regex";

/*
 * Turns a guide plus a set of variable values into readable instructions.
 *
 * Guide-view.js and Guide-step.js do the same job, but build an HTML string and
 * write it with innerHTML. The guide package builder renders the same content to
 * PDF, where there is no DOM, so the resolution rules live here instead and are
 * returned as segments:
 *
 *   [{ type: "text", value: "Invite " },
 *    { type: "var",  value: "joe@example.com" },   // render bold
 *    { type: "link", value: "https://github.com" }]
 *
 * The caller decides how to render each segment type, so the same resolver drives
 * both the on-page review and the PDF.
 */

/*
 * Marks where a variable sat while we work on the step as a flat string. A NUL
 * keeps the marker clear of anything a guide author could type. Built with
 * fromCharCode rather than written literally so the source stays plain text.
 */
const SENTINEL = String.fromCharCode(0);
const SENTINEL_SPLIT_REGEX = new RegExp(`${SENTINEL}(\\d+)${SENTINEL}`);

/*
 * Guide-step.js strips a leading conditional clause ("If <role> is admin: ...")
 * with CONDITIONAL_REGEX from util/regex.js. That regex is written against the
 * <span> markup it injects per variable, so it cannot be reused here. This is the
 * same shape - "if", then a variable, then a ":" or "," delimiter - matched
 * against the sentinel instead of a span.
 */
const CONDITIONAL_SEGMENT_REGEX = new RegExp(
  `if.*${SENTINEL}\\d+${SENTINEL}.*[:,] `,
  "gi"
);

const SCHEME_REGEX = /^(?:https?|ftp):\/\//i;

// Global regexes are module-level constants, so clone before using exec/split to
// keep lastIndex off the shared instance.
const clone = (regex) => new RegExp(regex.source, regex.flags);

/*
 * Seeds the value object for a guide: multi-value enums start as an array,
 * everything else as an empty string. Mirrors formatVariableObject in Guide-view.
 */
export const initVariableState = (guide) => {
  const values = {};

  for (const variable of guide?.variables || []) {
    values[variable.name] =
      variable.type === "enum" && variable.multipleValues ? [] : "";
  }

  return values;
};

export const splitVariables = (guide) => {
  const variables = guide?.variables || [];

  return {
    mandatory: variables.filter((variable) => variable.required),
    optional: variables.filter((variable) => !variable.required),
  };
};

/*
 * Matches the predicate Guide-view uses to build optionalVarArray: "", false,
 * undefined and empty arrays all count as empty.
 */
export const isVariableEmpty = (value) =>
  !value || value === "" || value.length === 0;

/*
 * True once every mandatory variable has a usable value.
 *
 * Booleans must be true rather than merely set: an unticked box renders as the
 * <name> placeholder rather than "false", and a placeholder must never reach a
 * client-facing PDF.
 */
export const isGuideComplete = (guide, values = {}) =>
  splitVariables(guide).mandatory.every(({ name, type }) => {
    const value = values[name];

    if (type === "boolean") return value === true;
    if (Array.isArray(value)) return value.length > 0;

    return typeof value === "string" && value.trim() !== "";
  });

/*
 * The <<var:name>> tokens for every optional variable still left blank. A step
 * containing one of these is hidden, which is what makes optional steps appear as
 * they are filled in.
 */
export const unfilledOptionalTokens = (guide, values = {}) =>
  splitVariables(guide)
    .optional.filter(({ name }) => isVariableEmpty(values[name]))
    .map(({ name }) => `<<var:${name}>>`);

export const visibleSteps = (guide, values = {}) => {
  const tokens = unfilledOptionalTokens(guide, values);

  return (guide?.steps || []).filter(
    (step) => !tokens.some((token) => step.includes(token))
  );
};

/*
 * What a single variable reads as in the finished instructions. Falls back to
 * <name> so an unfilled variable is still obvious, as Guide-step does.
 */
const variableDisplayValue = (name, value) => {
  if (typeof value === "string") return value || `<${name}>`;
  if (typeof value === "boolean") return value ? "true" : `<${name}>`;
  if (Array.isArray(value) && value.length > 0) return formatListString(value);

  return `<${name}>`;
};

/*
 * Only matches that is-url accepts become links, so in practice a URL already
 * carries a scheme by the time it gets here. Testing startsWith("https") would
 * turn an explicit http:// or ftp:// address into "https://http://...", so check
 * for any scheme instead and leave it alone.
 */
export const withScheme = (url) =>
  SCHEME_REGEX.test(url) ? url : `https://${url}`;

const textAndLinkSegments = (text) => {
  const segments = [];
  const regex = clone(URL_REGEX);

  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const [url] = match;

    if (!isUrl(url)) continue;

    if (match.index > lastIndex) {
      segments.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }

    segments.push({ type: "link", value: withScheme(url) });
    lastIndex = match.index + url.length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) });
  }

  return segments;
};

export const resolveStepSegments = (stepText, values = {}) => {
  // Splitting on a capturing regex alternates literal text and captured name.
  const parts = String(stepText).split(clone(VARIABLE_REGEX));

  const variableValues = [];
  let marked = "";

  parts.forEach((part, index) => {
    if (index % 2 === 0) {
      marked += part;
      return;
    }

    marked += `${SENTINEL}${variableValues.length}${SENTINEL}`;
    variableValues.push(variableDisplayValue(part, values[part]));
  });

  marked = marked
    .replaceAll(CONDITIONAL_SEGMENT_REGEX, "")
    .trim()
    .replace(/./, (character) => character.toUpperCase());

  const segments = [];

  marked.split(clone(SENTINEL_SPLIT_REGEX)).forEach((chunk, index) => {
    if (index % 2 === 1) {
      segments.push({ type: "var", value: variableValues[Number(chunk)] });
      return;
    }

    if (chunk) segments.push(...textAndLinkSegments(chunk));
  });

  return segments;
};

/*
 * Every visible step of a guide, resolved to segments. This is what the review
 * step and the PDF both render.
 */
export const resolveGuideSteps = (guide, values = {}) =>
  visibleSteps(guide, values).map((step) => resolveStepSegments(step, values));

export const segmentsToText = (segments) =>
  segments.map((segment) => segment.value).join("");
