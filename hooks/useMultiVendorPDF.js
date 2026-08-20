"use client";

import { useState, useEffect, useCallback } from "react";

/*
 * Draft state for the guide package builder at /guide-package.
 *
 * Everything lives in localStorage on the developer's own machine. The variable
 * values are client-identifying (usernames, email addresses, account IDs), so
 * none of this is ever sent to the server - only the guide IDs are, when the
 * wizard fetches the public guide content to render.
 *
 * Guide content itself is deliberately not stored: it is re-fetchable and would
 * bloat the entry.
 */
const STORAGE_KEY = "guide-package";

export const DEFAULT_PACKAGE = {
  meta: { title: "", preparedFor: "", preparedBy: "", intro: "" },
  guideIds: [],
  values: {},
};

const readStored = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!stored) return DEFAULT_PACKAGE;

    // Merge over the default so an entry written by an earlier version, or one a
    // user has edited by hand, cannot leave a key undefined.
    return {
      meta: { ...DEFAULT_PACKAGE.meta, ...(stored.meta || {}) },
      guideIds: Array.isArray(stored.guideIds) ? stored.guideIds : [],
      values: stored.values || {},
    };
  } catch (error) {
    console.error("Error reading stored guide package:", error);
    return DEFAULT_PACKAGE;
  }
};

const isEmptyPackage = ({ meta, guideIds, values }) =>
  guideIds.length === 0 &&
  Object.keys(values).length === 0 &&
  Object.values(meta).every((field) => !field);

const useMultiVendorPDF = () => {
  const [packageData, setPackageData] = useState(DEFAULT_PACKAGE);

  /*
   * localStorage is only readable in an effect, so the wizard must not decide
   * "the package is empty, start at step one" until the first read has landed.
   */
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setPackageData(readStored());
    setHydrated(true);
  }, []);

  // Persist after render rather than inside the updater, so the write is not a
  // side effect in a reducer. Skipped until hydrated, or the initial default
  // would overwrite a stored draft before it has been read.
  useEffect(() => {
    if (!hydrated) return;

    try {
      if (isEmptyPackage(packageData)) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(packageData));
      }
    } catch (error) {
      console.error("Error saving guide package:", error);
    }
  }, [packageData, hydrated]);

  /*
   * Accepts an updater as well as a value. The wizard writes on every keystroke,
   * so deriving the next state from the render-time value would drop writes when
   * two updates land in the same tick.
   */
  const setPackage = useCallback((updater) => {
    setPackageData((prev) =>
      typeof updater === "function" ? updater(prev) : updater
    );
  }, []);

  const clearPackage = useCallback(() => {
    setPackageData(DEFAULT_PACKAGE);
  }, []);

  return { packageData, setPackage, clearPackage, hydrated };
};

export default useMultiVendorPDF;
