"use client";

import { useState, useMemo, useCallback } from "react";

import GuideVariable from "@/components/guides/Guide-variable";
import SmallButton from "@/components/ui/SmallButton";

import {
  splitVariables,
  isGuideComplete,
  initVariableState,
} from "@/util/resolveGuideSteps";

/*
 * Step 3 - the details for each guide, one guide at a time.
 *
 * Reuses Guide-variable.js and the panel layout from Guide-view.js so the fields
 * behave exactly as they do on an individual interactive guide; the only
 * difference is that values are stored per guide id.
 */
const GuideVariablesStep = ({
  guides,
  values,
  onUpdateValue,
  onBack,
  onNext,
}) => {
  // Resume on the first guide still missing something, so returning from the
  // review step lands where the work is.
  const [index, setIndex] = useState(() => {
    const incomplete = guides.findIndex(
      (guide) => !isGuideComplete(guide, values[guide.id] || {})
    );

    return incomplete === -1 ? 0 : incomplete;
  });

  const guide = guides[index];

  /*
   * Fall back to a freshly seeded value for anything the stored draft is missing -
   * a guide may have gained a variable since the draft was saved, and the enum
   * inputs expect an array rather than undefined.
   */
  const guideValues = useMemo(
    () => ({ ...initVariableState(guide), ...(values[guide?.id] || {}) }),
    [guide, values]
  );

  const handleVariableUpdate = useCallback(
    (name, value) => onUpdateValue(guide.id, name, value),
    [guide, onUpdateValue]
  );

  const handleBoolUpdate = useCallback(
    (name) => onUpdateValue(guide.id, name, !guideValues[name]),
    [guide, guideValues, onUpdateValue]
  );

  const handleMultipleVariableUpdate = useCallback(
    (name, value) => {
      const current = Array.isArray(guideValues[name]) ? guideValues[name] : [];

      onUpdateValue(
        guide.id,
        name,
        current.includes(value)
          ? current.filter((option) => option !== value)
          : [...current, value]
      );
    },
    [guide, guideValues, onUpdateValue]
  );

  if (!guide) return null;

  const { mandatory, optional } = splitVariables(guide);
  const complete = isGuideComplete(guide, guideValues);

  const isFirst = index === 0;
  const isLast = index === guides.length - 1;

  const variableProps = {
    variables: guideValues,
    handleVariableUpdate,
    handleMultipleVariableUpdate,
    handleBoolUpdate,
  };

  return (
    <div>
      <p className="text-center text-xs font-bold text-grey">
        GUIDE {index + 1} OF {guides.length}
      </p>
      <h2
        className="mt-2 text-center text-2xl font-bold text-navy"
        data-testid="package-variables-guide-title"
      >
        {guide.title}
      </h2>
      <p className="mt-1 text-center text-xs text-grey">{guide.vendor}</p>

      {mandatory.length === 0 && optional.length === 0 ? (
        <p
          className="mt-12 text-center text-dark-grey"
          data-testid="package-no-variables"
        >
          This guide needs no extra details - its instructions are the same for
          everyone.
        </p>
      ) : (
        <div className="relative my-12 border border-navy p-4 px-8 max-w-[800px] rounded-md mx-auto">
          <h2 className="px-4 absolute top-0 left-8 -translate-y-1/2 text-navy font-bold bg-white">
            Guide details
          </h2>

          {mandatory.length > 0 ? (
            <div className="relative flex flex-col pt-8 p-4 mt-12 border border-navy rounded-sm">
              <p className="absolute top-0 left-4 mt-4 mb-2 -translate-y-full bg-navy rounded-sm py-2 px-2 text-white font-bold">
                Mandatory Variables
              </p>
              <p className="text-sm mb-4 text-dark-grey">
                These variables are mandatory and must be entered to populate the
                guide instructions.
              </p>
              {mandatory.map((variable) => (
                <GuideVariable
                  key={variable.name}
                  variable={variable}
                  {...variableProps}
                />
              ))}
            </div>
          ) : null}

          {optional.length > 0 ? (
            <div className="relative flex flex-col pt-8 p-4 mt-12 border border-navy rounded-sm">
              <p className="absolute top-0 left-4 mt-4 mb-2 -translate-y-full bg-navy rounded-sm py-2 px-2 text-white font-bold">
                Optional Variables
              </p>
              <p className="text-sm mb-4 text-dark-grey">
                These variables are optional. Entering values here will create
                optional steps in the guide instructions.
              </p>
              {optional.map((variable) => (
                <GuideVariable
                  key={variable.name}
                  variable={variable}
                  {...variableProps}
                />
              ))}
            </div>
          ) : null}
        </div>
      )}

      <div className="mt-12 flex justify-center gap-4">
        <SmallButton
          onClick={() => (isFirst ? onBack() : setIndex((prev) => prev - 1))}
          data_testid="package-back-button"
        >
          Back
        </SmallButton>
        <SmallButton
          type="info"
          onClick={() => (isLast ? onNext() : setIndex((prev) => prev + 1))}
          disabled={!complete}
          data_testid="package-next-button"
        >
          {complete
            ? isLast
              ? "Review package"
              : "Next guide"
            : "Complete the mandatory fields"}
        </SmallButton>
      </div>
    </div>
  );
};

export default GuideVariablesStep;
