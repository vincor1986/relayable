import formatListString from "@/util/formatListString";
import { resolveGuideSteps, isVariableEmpty } from "@/util/resolveGuideSteps";

/*
 * Flattens the wizard's guides plus its per-guide variable values into the shape
 * the review step and the PDF both render, so the preview a developer approves is
 * built from exactly the same data as the document their client receives.
 */
export const buildPackageData = (guides = [], values = {}) =>
  guides.map((guide) => {
    const guideValues = values[guide.id] || {};

    return {
      id: guide.id,
      title: guide.title,
      vendor: guide.vendor,
      description: guide.description,
      author: guide.author,
      steps: resolveGuideSteps(guide, guideValues),
      /*
       * Only variables that ended up with a value: an unfilled optional variable
       * has had its step removed, so defining it would just confuse the client.
       */
      glossary: (guide.variables || [])
        .filter((variable) => !isVariableEmpty(guideValues[variable.name]))
        .map((variable) => ({
          name: variable.name,
          description: variable.description,
          value: formatListString(guideValues[variable.name]),
        })),
    };
  });

export default buildPackageData;
