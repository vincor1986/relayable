"use client";

import { useState, useMemo, useCallback } from "react";

import slugify from "slugify";

import SmallButton from "@/components/ui/SmallButton";
import LoadingModal from "@/components/ui/Loading-modal";
import ErrorMessage from "@/components/ui/Error-message";
import StepCount from "@/components/contribute/creator/Step-count";

import useNotificationCtx from "@/store/useNotificationCtx";
import buildPackageData from "@/util/buildGuidePackage";
import { isGuideComplete } from "@/util/resolveGuideSteps";
import hRDate from "@/util/hRDate";

const StepPreview = ({ segments, index }) => (
  <div
    className="relative border border-light-grey rounded-md my-6 shadow-md p-6"
    data-testid="package-review-step"
  >
    <StepCount stepCount={index + 1} />
    <p className="text-dark-grey" data-testid="package-review-step-text">
      {segments.map((segment, segmentIndex) =>
        segment.type === "link" ? (
          <a
            key={segmentIndex}
            href={segment.value}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline text-blue"
          >
            {segment.value}
          </a>
        ) : (
          <span
            key={segmentIndex}
            className={segment.type === "var" ? "font-bold" : undefined}
          >
            {segment.value}
          </span>
        )
      )}
    </p>
  </div>
);

/*
 * Step 4 - preview and download.
 *
 * The preview and the PDF are both built from buildPackageData, so what the
 * developer approves here is what their client receives. Generation happens
 * entirely in the browser: @react-pdf/renderer and the document are imported only
 * when the button is pressed, which keeps them out of the page bundle and keeps
 * every entered value on this machine.
 */
const ReviewStep = ({ meta, guides, values, onBack }) => {
  const [generating, setGenerating] = useState(false);

  const { notifyUser } = useNotificationCtx();

  const packageData = useMemo(
    () => buildPackageData(guides, values),
    [guides, values]
  );

  const incompleteGuides = useMemo(
    () => guides.filter((guide) => !isGuideComplete(guide, values[guide.id] || {})),
    [guides, values]
  );

  const handleDownload = useCallback(async () => {
    setGenerating(true);

    try {
      const [{ pdf }, { default: PackageDocument }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./pdf/Package-document"),
      ]);

      const blob = await pdf(
        <PackageDocument
          meta={meta}
          guides={packageData}
          date={hRDate(new Date().toISOString())}
        />
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${slugify(meta.title || "guide-package", {
        lower: true,
        strict: true,
      })}.pdf`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Revoke on the next macrotask - some browsers abort a download whose blob
      // URL is released in the same tick as the click.
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      notifyUser("success", "Your guide package has been downloaded.");
    } catch (error) {
      console.error("Error generating guide package PDF:", error);
      notifyUser(
        "warning",
        "Something went wrong generating your PDF. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  }, [meta, packageData, notifyUser]);

  return (
    <div>
      <h2 className="text-center text-2xl font-bold text-navy">
        {meta.title || "Your guide package"}
      </h2>
      <p className="mx-auto mt-2 max-w-[600px] text-center text-dark-grey">
        Check the instructions below, then download the pack to send on. The PDF is
        built in your browser - none of the details you entered are sent to
        Relayable.
      </p>

      {incompleteGuides.length > 0 ? (
        <div className="mx-auto mt-8 max-w-[800px]">
          <ErrorMessage
            error={`${incompleteGuides.length} ${
              incompleteGuides.length === 1 ? "guide is" : "guides are"
            } missing mandatory details: ${incompleteGuides
              .map((guide) => guide.title)
              .join(", ")}`}
          />
        </div>
      ) : null}

      {packageData.map((guide) => (
        <div
          key={guide.id}
          className="relative my-12 border border-navy p-4 px-8 max-w-[800px] rounded-md mx-auto"
          data-testid={`package-review-guide-${guide.id}`}
        >
          <h3 className="px-4 absolute top-0 left-8 -translate-y-1/2 text-navy font-bold bg-white">
            {guide.vendor}
          </h3>
          <h4 className="mt-4 text-xl font-bold text-navy">{guide.title}</h4>
          <p className="mb-4 text-sm italic text-dark-grey">
            {guide.description}
          </p>

          {guide.steps.length === 0 ? (
            <p className="text-sm text-grey">
              No steps apply to this guide with the details provided.
            </p>
          ) : null}

          {guide.steps.map((segments, index) => (
            <StepPreview key={index} segments={segments} index={index} />
          ))}
        </div>
      ))}

      <div className="mt-12 flex flex-wrap justify-center gap-4">
        <SmallButton onClick={onBack} data_testid="package-back-button">
          Back
        </SmallButton>
        <SmallButton
          type="success"
          onClick={handleDownload}
          disabled={incompleteGuides.length > 0 || generating}
          data_testid="package-download-button"
        >
          Download PDF
        </SmallButton>
      </div>

      <LoadingModal isLoading={generating} message="Building your PDF..." />
    </div>
  );
};

export default ReviewStep;
