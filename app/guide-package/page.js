import SectionTitle from "@/components/ui/Section-title";
import GuidePackageWizard from "@/components/guide-package/Guide-package-wizard";

export const metadata = {
  title: "Build a Guide Package | Relayable",
  description:
    "Combine multiple platform guides into a single branded PDF you can send straight to your client.",
};

const GuidePackagePage = () => {
  return (
    <section className="p-4">
      <SectionTitle>Build a Guide Package</SectionTitle>
      <GuidePackageWizard />
    </section>
  );
};

export default GuidePackagePage;
