import { StyleSheet } from "@react-pdf/renderer";

/*
 * @react-pdf/renderer has no access to Tailwind, so the document cannot use the
 * `@theme inline` tokens the rest of the app styles with. The token values are
 * mirrored here, and here only - keep the document component free of hex values,
 * and keep these in step with `app/globals.css`.
 *
 * Fonts: react-pdf's built-in Helvetica is used rather than Nunito. Nunito comes
 * from next/font/google with no local files for Font.register to read, so matching
 * it would mean fetching from Google's CDN on every download - a needless failure
 * point for a difference nobody sees side by side.
 */
export const COLORS = {
  navy: "#285773",
  blue: "#3c82ac",
  green: "#40b57c",
  darkGreen: "#297550",
  darkGrey: "#4c4f4d",
  grey: "#8d9290",
  lightGrey: "#c3c6c5",
  white: "#ffffff",
};

const FONT = "Helvetica";
const FONT_BOLD = "Helvetica-Bold";
const FONT_ITALIC = "Helvetica-Oblique";

export const styles = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingBottom: 56,
    paddingHorizontal: 48,
    fontFamily: FONT,
    fontSize: 11,
    color: COLORS.darkGrey,
    lineHeight: 1.5,
  },

  // Cover
  coverBar: {
    height: 8,
    backgroundColor: COLORS.navy,
    borderRadius: 4,
    marginBottom: 32,
  },
  coverBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  // Height only, so the logo keeps its aspect ratio and sits level with the
  // wordmark beside it
  coverLogo: {
    height: 14,
    marginRight: 6,
  },
  coverBrand: {
    fontFamily: FONT_BOLD,
    fontSize: 12,
    color: COLORS.blue,
    letterSpacing: 1,
  },
  coverTitle: {
    fontFamily: FONT_BOLD,
    fontSize: 28,
    color: COLORS.navy,
    marginBottom: 16,
  },
  coverIntro: {
    fontFamily: FONT_ITALIC,
    fontSize: 11,
    color: COLORS.darkGrey,
    marginBottom: 32,
  },
  coverMetaRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  coverMetaLabel: {
    fontFamily: FONT_BOLD,
    fontSize: 9,
    color: COLORS.grey,
    width: 110,
    textTransform: "uppercase",
  },
  coverMetaValue: {
    fontSize: 11,
    color: COLORS.darkGrey,
    flex: 1,
  },

  // Contents
  contentsHeading: {
    fontFamily: FONT_BOLD,
    fontSize: 13,
    color: COLORS.navy,
    marginTop: 40,
    marginBottom: 12,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
  },
  contentsRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  contentsIndex: {
    fontFamily: FONT_BOLD,
    color: COLORS.blue,
    width: 22,
  },
  contentsTitle: {
    flex: 1,
  },
  contentsVendor: {
    color: COLORS.grey,
    fontSize: 10,
  },

  // Guide sections
  guideHeading: {
    fontFamily: FONT_BOLD,
    fontSize: 17,
    color: COLORS.navy,
    marginBottom: 4,
  },
  guideVendor: {
    fontFamily: FONT_BOLD,
    fontSize: 9,
    color: COLORS.blue,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  guideDescription: {
    fontFamily: FONT_ITALIC,
    color: COLORS.darkGrey,
    marginBottom: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
  },

  // Steps
  step: {
    flexDirection: "row",
    marginBottom: 14,
  },
  stepNumber: {
    fontFamily: FONT_BOLD,
    fontSize: 10,
    color: COLORS.white,
    backgroundColor: COLORS.navy,
    borderRadius: 10,
    width: 20,
    height: 20,
    paddingTop: 4,
    marginRight: 10,
    textAlign: "center",
  },
  stepText: {
    flex: 1,
    paddingTop: 2,
  },
  stepValue: {
    fontFamily: FONT_BOLD,
    color: COLORS.navy,
  },
  stepLink: {
    color: COLORS.blue,
    textDecoration: "underline",
  },
  noSteps: {
    fontFamily: FONT_ITALIC,
    color: COLORS.grey,
  },

  // Glossary
  appendixHeading: {
    fontFamily: FONT_BOLD,
    fontSize: 20,
    color: COLORS.navy,
    marginBottom: 4,
  },
  appendixIntro: {
    color: COLORS.grey,
    marginBottom: 24,
  },
  glossaryGuide: {
    fontFamily: FONT_BOLD,
    fontSize: 12,
    color: COLORS.navy,
    marginTop: 16,
    marginBottom: 8,
  },
  glossaryRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  glossaryName: {
    fontFamily: FONT_BOLD,
    fontSize: 10,
    color: COLORS.navy,
    width: 140,
    paddingRight: 8,
  },
  glossaryBody: {
    flex: 1,
  },
  glossaryValue: {
    fontFamily: FONT_BOLD,
    fontSize: 10,
    color: COLORS.darkGreen,
  },
  glossaryDescription: {
    fontSize: 10,
    color: COLORS.grey,
  },

  // Footer
  footer: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: COLORS.grey,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
    paddingTop: 8,
  },
});

export default styles;
