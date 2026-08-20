"use client";

import TextInput from "@/components/ui/Text-input";
import Textarea from "@/components/ui/Textarea";
import SmallButton from "@/components/ui/SmallButton";

/*
 * Step 2 - the cover page. Only the title is required; the rest simply appear on
 * the cover when filled.
 */
const PackageDetailsStep = ({ meta, onChange, onBack, onNext }) => (
  <div>
    <p className="mx-auto max-w-[600px] text-center text-dark-grey">
      These details appear on the front page of the PDF, so your client knows what
      the pack is and who sent it.
    </p>

    <div className="relative my-12 border border-navy p-4 px-8 max-w-[800px] rounded-md mx-auto">
      <h2 className="px-4 absolute top-0 left-8 -translate-y-1/2 text-navy font-bold bg-white">
        Package details
      </h2>

      <TextInput
        label="Package title"
        name="title"
        className="mt-6"
        value={meta.title}
        onChange={onChange}
        placeholder="e.g. Website handover - access requests"
        data_testid="package-title-input"
      />
      <TextInput
        label="Prepared for"
        name="preparedFor"
        value={meta.preparedFor}
        onChange={onChange}
        required={false}
        placeholder="Your client's name or company"
        data_testid="package-prepared-for-input"
      />
      <TextInput
        label="Prepared by"
        name="preparedBy"
        value={meta.preparedBy}
        onChange={onChange}
        required={false}
        placeholder="Your name or company"
        data_testid="package-prepared-by-input"
      />
      <Textarea
        label="Introduction"
        name="intro"
        value={meta.intro}
        onChange={onChange}
        rows={3}
        required={false}
        placeholder="Optional: a short note explaining why you need this access."
        data_testid="package-intro-textarea"
      />
    </div>

    <div className="mt-12 flex justify-center gap-4">
      <SmallButton onClick={onBack} data_testid="package-back-button">
        Back
      </SmallButton>
      <SmallButton
        type="info"
        onClick={onNext}
        disabled={!meta.title.trim()}
        data_testid="package-next-button"
      >
        Next
      </SmallButton>
    </div>
  </div>
);

export default PackageDetailsStep;
