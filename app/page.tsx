import { CONTACT_EMAIL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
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
