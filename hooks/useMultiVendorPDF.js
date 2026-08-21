"use client";

import { useState, useEffect, useCallback } from "react";

/*
 * Draft state for the guide package builder at /guide-package.
 *
 * Everything lives in state on the client side. The variable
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

const useMultiVendorPDF = () => {
  const [packageData, setPackageData] = useState(DEFAULT_PACKAGE);

  // Remove localStorage data if storage key exists
  useEffect(() => {
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  /*
   * Accepts an updater as well as a value. The wizard writes on every keystroke,
   * so deriving the next state from the render-time value would drop writes when
   * two updates land in the same tick.
   */
  const setPackage = useCallback((updater) => {
    setPackageData((prev) =>
      typeof updater === "function" ? updater(prev) : updater,
    );
  }, []);

  const clearPackage = useCallback(() => {
    setPackageData(DEFAULT_PACKAGE);
  }, []);

  return { packageData, setPackage, clearPackage };
};

export default useMultiVendorPDF;
