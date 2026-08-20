"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";

import LoadingModal from "@/components/ui/Loading-modal";
import SmallButton from "@/components/ui/SmallButton";
import StepIndicator from "./Step-indicator";
import SelectGuidesStep from "./Select-guides-step";
import PackageDetailsStep from "./Package-details-step";
import GuideVariablesStep from "./Guide-variables-step";
import ReviewStep from "./Review-step";

import useMultiVendorPDF from "@/hooks/useMultiVendorPDF";
import useNotificationCtx from "@/store/useNotificationCtx";
import { getFullGuidesByIds } from "@/actions/guides";
import { initVariableState } from "@/util/resolveGuideSteps";

const STEPS = [
  "Select guides",
  "Package details",
  "Guide details",
  "Review & download",
];

const GuidePackageWizard = () => {
  const [step, setStep] = useState(0);
  const [guides, setGuides] = useState([]);
  const [loadingGuides, setLoadingGuides] = useState(false);

  const { packageData, setPackage, clearPackage, hydrated } =
    useMultiVendorPDF();

  const { meta, guideIds, values } = packageData;

  const { notifyUser } = useNotificationCtx();

  /*
   * notifyUser is redefined whenever the notification provider re-renders, so
   * depending on it directly would make a failed fetch notify, re-render, and
   * fetch again in a loop. Read it through a ref instead.
   */
  const notifyRef = useRef(notifyUser);

  useEffect(() => {
    notifyRef.current = notifyUser;
  }, [notifyUser]);

  /*
   * Only the guide ids go to the server; the public guide content comes back so
   * the wizard can render the steps. Keyed on a joined string so an unrelated
   * change (typing a package title) cannot trigger a refetch.
   */
  const guideIdsKey = guideIds.join(",");

  useEffect(() => {
    if (!hydrated) return;

    const ids = guideIdsKey ? guideIdsKey.split(",") : [];

    if (ids.length === 0) {
      setGuides([]);
      return;
    }

    let active = true;
    setLoadingGuides(true);

    getFullGuidesByIds(ids).then(([fetchedGuides, error]) => {
      if (!active) return;

      if (error) {
        notifyRef.current("warning", error);
      } else {
        setGuides(fetchedGuides);
      }

      setLoadingGuides(false);
    });

    return () => {
      active = false;
    };
  }, [hydrated, guideIdsKey]);

  /*
   * Reconcile the draft against what the server actually returned: seed values for
   * newly added guides, and drop any id that no longer exists so a guide deleted
   * since the draft was saved cannot hold the wizard on step one forever.
   */
  useEffect(() => {
    if (guides.length === 0) return;

    const fetchedIds = new Set(guides.map((guide) => guide.id));

    setPackage((prev) => {
      const nextIds = prev.guideIds.filter((id) => fetchedIds.has(id));
      const nextValues = {};

      let changed = nextIds.length !== prev.guideIds.length;

      for (const guide of guides) {
        nextValues[guide.id] =
          prev.values[guide.id] || initVariableState(guide);

        if (!prev.values[guide.id]) changed = true;
      }

      if (Object.keys(nextValues).length !== Object.keys(prev.values).length) {
        changed = true;
      }

      // Returning prev unchanged lets React bail out rather than loop
      return changed ? { ...prev, guideIds: nextIds, values: nextValues } : prev;
    });
  }, [guides, setPackage]);

  const selectedGuides = useMemo(
    () => guides.filter((guide) => guideIds.includes(guide.id)),
    [guides, guideIds]
  );

  const toggleGuide = useCallback(
    (guide) => {
      setPackage((prev) => {
        if (!prev.guideIds.includes(guide.id)) {
          return { ...prev, guideIds: [...prev.guideIds, guide.id] };
        }

        // Drop the entered values too, so deselecting a guide does not leave the
        // client's details sitting in localStorage
        const remainingValues = { ...prev.values };
        delete remainingValues[guide.id];

        return {
          ...prev,
          guideIds: prev.guideIds.filter((id) => id !== guide.id),
          values: remainingValues,
        };
      });
    },
    [setPackage]
  );

  const updateMeta = useCallback(
    (event) => {
      const { name, value } = event.target;

      setPackage((prev) => ({ ...prev, meta: { ...prev.meta, [name]: value } }));
    },
    [setPackage]
  );

  const updateValue = useCallback(
    (guideId, name, value) => {
      setPackage((prev) => ({
        ...prev,
        values: {
          ...prev.values,
          [guideId]: { ...prev.values[guideId], [name]: value },
        },
      }));
    },
    [setPackage]
  );

  const handleClear = useCallback(() => {
    clearPackage();
    setGuides([]);
    setStep(0);
    notifyRef.current("info", "Guide package cleared");
  }, [clearPackage]);

  const loading = !hydrated || loadingGuides;

  /*
   * Steps past the first need the fetched guides, so hold the user on step 1
   * until they arrive - otherwise a restored draft would render an empty form.
   */
  const readyForDetails = selectedGuides.length === guideIds.length;

  const renderStep = () => {
    if (step === 0 || !readyForDetails) {
      return (
        <SelectGuidesStep
          selectedIds={guideIds}
          selectedGuides={selectedGuides}
          onToggle={toggleGuide}
          onNext={() => setStep(1)}
        />
      );
    }

    if (step === 1) {
      return (
        <PackageDetailsStep
          meta={meta}
          onChange={updateMeta}
          onBack={() => setStep(0)}
          onNext={() => setStep(2)}
        />
      );
    }

    if (step === 2) {
      return (
        <GuideVariablesStep
          guides={selectedGuides}
          values={values}
          onUpdateValue={updateValue}
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      );
    }

    return (
      <ReviewStep
        meta={meta}
        guides={selectedGuides}
        values={values}
        onBack={() => setStep(2)}
      />
    );
  };

  return (
    <div className="relative">
      <StepIndicator steps={STEPS} current={readyForDetails ? step : 0} />

      {renderStep()}

      {guideIds.length > 0 ? (
        <div className="mt-16 flex justify-center">
          <SmallButton
            type="warning"
            onClick={handleClear}
            data_testid="package-clear-button"
          >
            Clear package
          </SmallButton>
        </div>
      ) : null}

      <p className="mt-8 text-center text-xs text-grey">
        Your package is saved in this browser only. The details you enter are never
        sent to Relayable.
      </p>

      <LoadingModal isLoading={loading} message="Loading your package..." />
    </div>
  );
};

export default GuidePackageWizard;
