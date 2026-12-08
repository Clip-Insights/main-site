import { CONTACT_EMAIL, SITE_DESCRIPTION, SITE_NAME, SITE_URL, STORE_URL } from "@/lib/site";
import { CHROME_STORE_PROOF } from "@/lib/site.config";
import { pageMetadata } from "@/lib/seo";
import { StructuredData } from "@/components/structured-data";
import { Testimonials } from "@/components/testimonials";
import { MidCta, ProblemSection, CaptureSection, ClosingSection, FaqSection, Hero, KeepSection, LibrarySection, UnderstandSection, WorkflowNav } from "@/components/home/sections";
import styles from "./landing.module.css";

const HOME_TITLE = "Clip Insights: YouTube study notes, screenshots & PDF export";
// `absolute` skips the "| Clip Insights" title template; Open Graph and Twitter use the same title.
export const metadata = { ...pageMetadata(HOME_TITLE, SITE_DESCRIPTION, "/"), title: { absolute: HOME_TITLE } };
const identity = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, alternateName: "ClipInsights", url: SITE_URL, logo: `${SITE_URL}/logo-light.svg`, email: CONTACT_EMAIL },
    {
      "@type": "SoftwareApplication", "@id": `${SITE_URL}/#software`, name: SITE_NAME, description: SITE_DESCRIPTION, url: SITE_URL, installUrl: STORE_URL,
      applicationCategory: "EducationalApplication", operatingSystem: "Chrome", publisher: { "@id": `${SITE_URL}/#organization` },
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
      // Only with real ratings from the Chrome Web Store (lib/site.config.ts).
      ...(CHROME_STORE_PROOF.ratingCount >= 1 && {
        aggregateRating: { "@type": "AggregateRating", ratingValue: CHROME_STORE_PROOF.rating, ratingCount: CHROME_STORE_PROOF.ratingCount, bestRating: 5, worstRating: 1 },
      }),
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, alternateName: "ClipInsights", url: SITE_URL, description: SITE_DESCRIPTION, inLanguage: "en", publisher: { "@id": `${SITE_URL}/#organization` } },
  ],
};

export default function Home() {
  return <div className={styles.landing}>
    <StructuredData data={identity}/>
    <Hero/>
    <ProblemSection/>
    <WorkflowNav/>
    <CaptureSection/>
    <UnderstandSection/>
    <KeepSection/>
    <MidCta/>
    <LibrarySection/>
    <Testimonials/>
    <FaqSection/>
    <ClosingSection/>
  </div>;
}
