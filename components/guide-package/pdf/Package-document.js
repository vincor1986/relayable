import { Document, Page, Text, View, Link, Image } from "@react-pdf/renderer";

import { styles } from "./pdfTheme";

import logoSmall from "@/public/images/logo/logo-small.png";

/*
 * next/image gives a root-relative path (/_next/static/media/...), which react-pdf
 * cannot fetch on its own - it needs an absolute URL. This module is only ever
 * imported in the browser, but the guard keeps it safe if that changes.
 */
const logoSource = () =>
  typeof window === "undefined"
    ? logoSmall.src
    : new URL(logoSmall.src, window.location.origin).href;

/*
 * The downloadable guide package.
 *
 * Rendered in the browser via pdf().toBlob() - see Review-step.js - so no variable
 * value ever leaves the user's machine. This module is imported dynamically at
 * download time to keep @react-pdf/renderer out of the initial page bundle.
 *
 * Steps arrive already resolved as segments (see util/resolveGuideSteps.js), so
 * this file only decides how each segment type looks.
 */

const StepSegments = ({ segments }) =>
  segments.map((segment, index) => {
    if (segment.type === "link") {
      return (
        <Link key={index} src={segment.value} style={styles.stepLink}>
          {segment.value}
        </Link>
      );
    }

    return (
      <Text
        key={index}
        style={segment.type === "var" ? styles.stepValue : undefined}
      >
        {segment.value}
      </Text>
    );
  });

const PageFooter = ({ title }) => (
  <View style={styles.footer} fixed>
    <Text>{title}</Text>
    <Text
      render={({ pageNumber, totalPages }) =>
        `Page ${pageNumber} of ${totalPages}`
      }
    />
  </View>
);

const CoverMetaRow = ({ label, value }) =>
  value ? (
    <View style={styles.coverMetaRow}>
      <Text style={styles.coverMetaLabel}>{label}</Text>
      <Text style={styles.coverMetaValue}>{value}</Text>
    </View>
  ) : null;

const PackageDocument = ({ meta = {}, guides = [], date }) => {
  const title = meta.title || "Guide Package";

  return (
    <Document title={title} author={meta.preparedBy || "Relayable"}>
      <Page size="A4" style={styles.page}>
        <View style={styles.coverBar} />
        <View style={styles.coverBrandRow}>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf's Image is
              not an HTML img and accepts no alt prop */}
          <Image src={logoSource()} style={styles.coverLogo} />
          <Text style={styles.coverBrand}>RELAYABLE</Text>
        </View>
        <Text style={styles.coverTitle}>{title}</Text>

        {meta.intro ? (
          <Text style={styles.coverIntro}>{meta.intro}</Text>
        ) : null}

        <CoverMetaRow label="Prepared for" value={meta.preparedFor} />
        <CoverMetaRow label="Prepared by" value={meta.preparedBy} />
        <CoverMetaRow label="Date" value={date} />
        <CoverMetaRow
          label="Guides"
          value={`${guides.length} ${
            guides.length === 1 ? "guide" : "guides"
          } included`}
        />

        <Text style={styles.contentsHeading}>What this pack covers</Text>
        {guides.map((guide, index) => (
          <View key={guide.id} style={styles.contentsRow}>
            <Text style={styles.contentsIndex}>{index + 1}.</Text>
            <View style={styles.contentsTitle}>
              <Text>{guide.title}</Text>
              <Text style={styles.contentsVendor}>{guide.vendor}</Text>
            </View>
          </View>
        ))}

        <PageFooter title={title} />
      </Page>

      {guides.map((guide) => (
        <Page key={guide.id} size="A4" style={styles.page}>
          <Text style={styles.guideHeading}>{guide.title}</Text>
          <Text style={styles.guideVendor}>{guide.vendor}</Text>

          {guide.description ? (
            <Text style={styles.guideDescription}>{guide.description}</Text>
          ) : null}

          {guide.steps.length === 0 ? (
            <Text style={styles.noSteps}>
              No steps apply to this guide with the details provided.
            </Text>
          ) : null}

          {guide.steps.map((segments, index) => (
            // A step is one action, so keeping it whole avoids orphaning its number
            <View key={index} style={styles.step} wrap={false}>
              <Text style={styles.stepNumber}>{index + 1}</Text>
              <Text style={styles.stepText}>
                <StepSegments segments={segments} />
              </Text>
            </View>
          ))}

          <PageFooter title={title} />
        </Page>
      ))}

      {guides.some((guide) => guide.glossary.length > 0) ? (
        <Page size="A4" style={styles.page}>
          <Text style={styles.appendixHeading}>Reference</Text>
          <Text style={styles.appendixIntro}>
            The details used to personalise the instructions in this pack.
          </Text>

          {guides
            .filter((guide) => guide.glossary.length > 0)
            .map((guide) => (
              <View key={guide.id}>
                <Text style={styles.glossaryGuide}>
                  {guide.vendor} - {guide.title}
                </Text>
                {guide.glossary.map((entry) => (
                  <View
                    key={entry.name}
                    style={styles.glossaryRow}
                    wrap={false}
                  >
                    <Text style={styles.glossaryName}>{entry.name}</Text>
                    <View style={styles.glossaryBody}>
                      <Text style={styles.glossaryValue}>{entry.value}</Text>
                      {entry.description ? (
                        <Text style={styles.glossaryDescription}>
                          {entry.description}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            ))}

          <PageFooter title={title} />
        </Page>
      ) : null}
    </Document>
  );
};

export default PackageDocument;
