"use client";

import Image from "next/image";
import { useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

import VendorBadge from "../ui/Vendor-badge";
import GuideStep from "./Guide-step";
import SmallButton from "../ui/SmallButton";
import { EyeIcon, StarIcon } from "../ui/Icons";
import GuideVariable from "./Guide-variable";

import logoSmall from "@/public/images/logo/logo-small.png";
import shieldImg from "@/public/images/icons/trust.png";
import copyImg from "@/public/images/icons/copy.png";

import ALL_VENDORS from "@/data/vendors";
import hRDate from "@/util/hRDate";

import useFavourites from "@/hooks/useFavourites";

/*
 * Step resolution is shared with the guide package builder (/guide-package) so the
 * steps shown here, the text copied to the clipboard and the generated PDF cannot
 * drift apart.
 */
import {
  initVariableState,
  splitVariables,
  isGuideComplete,
  unfilledOptionalTokens,
  resolveStepSegments,
  segmentsToText,
} from "@/util/resolveGuideSteps";

const formatStepsClipboard = (resolvedSteps) =>
  resolvedSteps.map((text, index) => `Step ${index + 1}: ${text}\n`).join("\n") +
  "\n";

const formatSteps = (steps) => {
  return steps.map((s) => ({
    text: s,
    id: Math.random().toString(36).substr(2, 9),
  }));
};

const GuideView = ({ guide }) => {
  const [variables, setVariables] = useState(() => initVariableState(guide));
  const [steps] = useState(() => formatSteps(guide.steps));

  const { mandatory: mandatoryVariables, optional: optionalVariables } = useMemo(
    () => splitVariables(guide),
    [guide]
  );

  const optionalVarArray = useMemo(
    () => unfilledOptionalTokens(guide, variables),
    [guide, variables]
  );

  const guideSteps = useMemo(
    () =>
      steps.filter(
        (step) => !optionalVarArray.some((v) => step.text.includes(v))
      ),
    [steps, optionalVarArray]
  );

  const { favourites, toggleFavourite } = useFavourites();
  const router = useRouter();

  const isFavourite = useMemo(
    () => favourites.includes(guide.id),
    [favourites, guide.id]
  );

  const imageSrc = useMemo(
    () => (guide.author.includes("Relayable") ? logoSmall : shieldImg),
    [guide.author]
  );

  const vendor = useMemo(
    () => ALL_VENDORS.find((v) => v.name === guide.vendor),
    [guide.vendor]
  );

  const handleVariableUpdate = useCallback((name, value) => {
    setVariables((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const handleBoolUpdate = useCallback((name) => {
    setVariables((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  }, []);

  const handleMultipleVariableUpdate = useCallback(
    (name, value) => {
      const present = variables[name].includes(value);
      setVariables((prev) => ({
        ...prev,
        [name]: present
          ? prev[name].filter((v) => v !== value)
          : [...prev[name], value],
      }));
    },
    [variables]
  );

  const copyValid = useMemo(
    () => isGuideComplete(guide, variables),
    [guide, variables]
  );

  const handleCopyToClipboard = useCallback(() => {
    const resolvedSteps = guideSteps.map((step) =>
      segmentsToText(resolveStepSegments(step.text, variables))
    );

    navigator.clipboard.writeText(formatStepsClipboard(resolvedSteps));
  }, [guideSteps, variables]);

  const favText = useMemo(
    () => (isFavourite ? "Remove from shortcuts" : "Add to shortcuts"),
    [isFavourite]
  );

  return (
    <section className="relative p-4">
      <div className="absolute flex-col justify-end gap-8 top-2 right-4">
        <div
          className="flex justify-end mb-2 gap-2 items-center h-8"
          title={favText}
          onClick={() => toggleFavourite(guide.id)}
        >
          <p className="hidden text-xs font-bold text-navy md:block">
            {favText}
          </p>
          <StarIcon
            className="navy cursor-pointer h-8 w-8"
            fill={isFavourite ? "gold" : "transparent"}
          />
        </div>
        <div
          className="flex justify-end gap-2 items-center cursor-pointer h-8"
          title="Request review"
          onClick={() => router.push(`/guides/request-review/${guide.id}`)}
        >
          <p className="hidden text-xs font-bold text-navy md:block">
            Request review
          </p>
          <EyeIcon className="cursor-pointer h-8 w-8" />
        </div>
      </div>
      <h2
        className="text-navy text-4xl font-bold mb-2 mr-14 text-wrap max-w-[600px]"
        data-testid={`guide-title-${guide.slug}`}
      >
        {guide.title} - {guide.vendor}
      </h2>
      <p className="mb-8 text-navy font-bold italic">{guide.description}</p>
      <VendorBadge vendor={vendor} />
      <div className="mt-2 mb-20 flex gap-2 items-center ">
        <Image src={imageSrc} alt="profile image" className="w-8 h-8" />
        <p className="text-sm text-gray-500">By {guide.author}</p>
        <p className="mx-1 text-3xl text-gray-200">|</p>
        <p className="align-self-end text-sm text-gray-500">
          Last updated: {hRDate(guide.lastUpdated)}
        </p>
      </div>
      <div className="relative my-6 border border-navy p-4 px-8 max-w-[800px] rounded-md mx-auto">
        <h2 className="px-4 absolute top-0 left-8 -translate-y-1/2 text-navy font-bold bg-white font-lg">
          Dynamic Variables
        </h2>
        <p className="my-4 font-bold text-navy">
          Complete the below fields to dynamically populate the instruction
          steps:
        </p>
        <div className="relative flex flex-col pt-8 p-4 mt-12 border border-navy rounded-sm">
          <p className="absolute top-0 left-4 mt-4 mb-2 -translate-y-full bg-navy rounded-sm py-2 px-2 text-white font-bold">
            Mandatory Variables
          </p>
          <p className="text-sm mb-4 text-dark-grey">
            These variables are mandatory and must be entered to populate the
            guide instructions.
          </p>
          {mandatoryVariables.map((variable) => (
            <GuideVariable
              key={variable.name}
              variable={variable}
              variables={variables}
              handleVariableUpdate={handleVariableUpdate}
              handleMultipleVariableUpdate={handleMultipleVariableUpdate}
              handleBoolUpdate={handleBoolUpdate}
            />
          ))}
        </div>
        {optionalVariables.length > 0 ? (
          <div className="relative flex flex-col pt-8 p-4 mt-12 border border-navy rounded-sm">
            <p className="absolute top-0 left-4 mt-4 mb-2 -translate-y-full bg-navy rounded-sm py-2 px-2 text-white font-bold">
              Optional Variables
            </p>
            <p className="text-sm mb-4 text-dark-grey">
              These variables are optional. Entering values here will create
              optional steps in the guide instructions.
            </p>
            {optionalVariables.map((variable) => (
              <GuideVariable
                key={variable.name}
                variable={variable}
                variables={variables}
                handleVariableUpdate={handleVariableUpdate}
                handleMultipleVariableUpdate={handleMultipleVariableUpdate}
                handleBoolUpdate={handleBoolUpdate}
              />
            ))}
          </div>
        ) : null}
      </div>
      <SmallButton
        className="mt-20 mx-auto"
        type="info"
        onClick={handleCopyToClipboard}
        disabled={!copyValid}
      >
        Copy Instructions to Clipboard
        <Image src={copyImg} alt="copy icon" width={16} height={16} />
      </SmallButton>
      <div
        className="relative mt-12 mb-6 border border-navy p-4 max-w-[800px] rounded-md mx-auto"
        data-testid="guide-steps-section"
      >
        <h2 className="px-4 absolute top-0 left-8 -translate-y-1/2 text-navy font-bold bg-white font-lg">
          Step-by-step Guide
        </h2>
        {guideSteps.map((step, index, arr) => (
          <div key={step.id}>
            <GuideStep index={index} step={step.text} variables={variables} />
            {index < arr.length - 1 ? <hr className="border-navy/30" /> : null}
          </div>
        ))}
      </div>
    </section>
  );
};

export default GuideView;
