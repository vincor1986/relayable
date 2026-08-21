"use client";

import { useState, useEffect, useMemo } from "react";

import SmallButton from "@/components/ui/SmallButton";
import VendorHeader from "@/components/ui/Vendor-header";
import TextLink from "@/components/ui/Text-link";
import SelectableGuideBadge from "./Selectable-guide-badge";

import { queryGuides } from "@/actions/guides";
import ALL_VENDORS from "@/data/vendors";

/*
 * Step 1 - pick the guides that go in the package. Search mirrors
 * components/guides/Search.js (same server action, same 500ms debounce), but the
 * results toggle selection instead of navigating.
 */
const SelectGuidesStep = ({
  selectedIds,
  selectedGuides,
  onToggle,
  onNext,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(true);
  const [initiated, setInitiated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      queryGuides(query !== "" ? query : "¬").then(
        ([fetchedResults, error]) => {
          if (error) {
            console.error("Error fetching guides:", error);
          } else {
            setResults(fetchedResults);
          }
          setSearching(false);
          setInitiated(true);
        },
      );
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  const activeVendors = useMemo(
    () =>
      ALL_VENDORS.filter((vendor) =>
        results.some((guide) => guide.vendor === vendor.name),
      ).sort((a, b) => a.name.localeCompare(b.name)),
    [results],
  );

  return (
    <div>
      <p className="mx-auto max-w-[600px] text-center text-dark-grey">
        Search for the guides your client needs and tick every one you want in
        the pack. You will fill in the details for each of them next.
      </p>

      <div className="mx-auto max-w-[600px] my-8">
        <input
          className="border border-zinc-300 h-12 w-full rounded-md p-2 px-4"
          onChange={(event) => setQuery(event.target.value)}
          value={query}
          placeholder="Search by title, platform or description..."
          type="text"
          name="package-search"
          data-testid="package-search-input"
        />
      </div>

      {selectedGuides.length > 0 ? (
        <div className="relative my-12 border border-navy p-4 px-8 max-w-[800px] rounded-md mx-auto">
          <h2 className="px-4 absolute top-0 left-8 -translate-y-1/2 text-navy font-bold bg-white">
            In this package
          </h2>
          <ul className="mt-2" data-testid="package-selection-summary">
            {selectedGuides.map((guide) => (
              <li
                key={guide.id}
                className="flex items-center justify-between gap-4 border-b border-light-grey/60 py-2 last:border-0"
              >
                <div>
                  <p className="font-bold text-navy">{guide.title}</p>
                  <p className="text-xs text-grey">{guide.vendor}</p>
                </div>
                <SmallButton
                  type="warning"
                  onClick={() => onToggle(guide)}
                  data_testid={`package-remove-${guide.slug}`}
                >
                  Remove
                </SmallButton>
              </li>
            ))}
          </ul>
          <SmallButton
            className="mt-4 mx-auto"
            type="info"
            onClick={onNext}
            disabled={selectedIds.length === 0 || searching}
            data_testid="package-next-button"
          >
            {selectedIds.length === 0
              ? "Select at least one guide"
              : `Continue with ${selectedIds.length} ${
                  selectedIds.length === 1 ? "guide" : "guides"
                }`}
          </SmallButton>
        </div>
      ) : null}

      {initiated && results.length === 0 ? (
        <p className="mt-12 text-center">
          No results to show. Please alter your search term and try again, or
          use <TextLink href="/ai/create">Relayable AI</TextLink> to generate a
          guide.
        </p>
      ) : null}

      {activeVendors.map((vendor) => (
        <div key={vendor.name} data-testid="package-results-container">
          <VendorHeader vendor={vendor} />
          <ul className="mt-2 md:grid md:grid-cols-2 md:gap-4">
            {results
              .filter((guide) => guide.vendor === vendor.name)
              .map((guide) => (
                <SelectableGuideBadge
                  key={guide.id}
                  guide={guide}
                  selected={selectedIds.includes(guide.id)}
                  onToggle={onToggle}
                />
              ))}
          </ul>
        </div>
      ))}

      <SmallButton
        className="mt-12 mx-auto"
        type="info"
        onClick={onNext}
        disabled={selectedIds.length === 0 || searching}
        data_testid="package-next-button"
      >
        {selectedIds.length === 0
          ? "Select at least one guide"
          : `Continue with ${selectedIds.length} ${
              selectedIds.length === 1 ? "guide" : "guides"
            }`}
      </SmallButton>
    </div>
  );
};

export default SelectGuidesStep;
