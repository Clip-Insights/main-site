import Image from "next/image";
import { Arrow } from "./icons";
import { PdfPages } from "./product-visuals";
import styles from "./product-demo.module.css";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const stages = [
  {
    label: "Capture", title: "Keep the moment that matters.",
    description: "Save a useful frame and put the explanation in your own words. Each note keeps its place in the video.",
    image: "extension.png", alt: "Current extension with a captured frame and timestamped note",
    detail: "Screenshots + timestamped notes",
  },
  {
    label: "Understand", title: "Give the ideas a second look.",
    description: "Start with a summary and key points from the available transcript. Ask a follow-up question when something needs more explanation.",
    image: "summary.png", alt: "Current summary view explaining gradient descent and learning rate",
    detail: "AI requires sign-in and an available transcript.",
  },
  {
    label: "Keep", title: "Take the useful parts with you.",
    description: "Bring your screenshots, notes, and generated insights together as a PDF you can open whenever you need it.",
    image: null, alt: "", detail: "Actual PDF output from this sample session",
  },
] as const;

// Radix Tabs (via shadcn) handles arrow keys, Home and End. forceMount keeps every
// panel in the HTML so all three steps stay indexable; Radix then no longer hides
// inactive panels, so the .panel[data-state="inactive"] rule does.
const triggerClass = "h-auto min-h-[60px] justify-start gap-3 rounded-none border-0 border-b-2 border-transparent px-0 py-4 text-left text-[15px] font-semibold text-muted-foreground after:hidden hover:text-primary-hover focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-[5px] focus-visible:outline-ring data-active:border-primary data-active:text-primary-hover max-[600px]:gap-[7px] max-[600px]:text-[13px] [&>span]:text-[10px] [&>span]:font-normal [&_svg]:ml-auto [&_svg:not([class*='size-'])]:size-[18px] max-[600px]:[&_svg]:hidden";
const panelClass = "text-base leading-[1.65] focus-visible:outline-3 focus-visible:outline-offset-[5px] focus-visible:outline-ring";

// Step titles sit one level below the surrounding heading: h3 under the home page's
// section h2, h2 directly under the features page h1.
export function ProductDemo({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return <Tabs defaultValue={stages[0].label} className={`${styles.demo} gap-0`}>
    <TabsList variant="line" aria-label="Explore a study session" className="grid w-full grid-cols-3 gap-6 rounded-none border-b p-0 group-data-horizontal/tabs:h-auto max-[600px]:gap-4">
      {stages.map((stage, index) => <TabsTrigger key={stage.label} value={stage.label} className={triggerClass}><span>0{index + 1}</span>{stage.label}<Arrow/></TabsTrigger>)}
    </TabsList>
    {stages.map((stage, index) => <TabsContent key={stage.label} value={stage.label} forceMount className={`${styles.panel} ${panelClass}`}>
      <div className={styles.copy}>
        <p className={styles.kicker}>ONE LESSON. SOMETHING TO BUILD ON.</p>
        <Heading className={styles.title}>{stage.title}</Heading><p>{stage.description}</p>
        {index === 2
          ? <a className="text-link" href="/sample-notes.pdf" download>Download the sample PDF <Arrow/></a>
          : <a className="text-link" href={index === 0 ? "/guides/notes-and-pdf-export" : "/guides/ai-and-transcripts"}>Explore the guide <Arrow/></a>}
        <small>{stage.detail}</small>
      </div>
      <div className={styles.visual}>{stage.image
        ? <Image src={`/product/${stage.image}`} width={720} height={900} sizes="(max-width: 600px) 80vw, 330px" alt={stage.alt}/>
        : <PdfPages/>}</div>
    </TabsContent>)}
    <p className={styles.caption}>Explore the current interface with an example lesson. Sample notes and AI responses are illustrative.</p>
  </Tabs>;
}
