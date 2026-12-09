import type { ReactNode } from "react";
import Link from "next/link";
import { Arrow } from "./icons";
import { CaptureVisual, PdfPages } from "./product-visuals";
import { AiChatLive } from "./home/ai-chat-live";
import { FeatureTabs } from "./feature-tabs";
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FEATURES, STEPS, type StepId } from "@/lib/features";
import s from "./feature-steps.module.css";

const VISUALS: Record<StepId, ReactNode> = { capture: <CaptureVisual/>, understand: <AiChatLive/>, keep: <PdfPages/> };

const triggerClass = "h-auto min-h-[60px] justify-start gap-3 rounded-none border-0 border-b-2 border-transparent px-0 py-4 text-left text-[15px] font-semibold text-muted-foreground after:hidden hover:text-primary-hover focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-[5px] focus-visible:outline-ring data-active:border-primary data-active:text-primary-hover max-[600px]:min-h-11 max-[600px]:py-2 max-[600px]:gap-[7px] max-[600px]:text-[13px] [&>span]:text-xs [&>span]:font-normal [&_svg]:ml-auto [&_svg:not([class*='size-'])]:size-[18px] max-[600px]:[&_svg]:hidden";

// Features page body: one tab per study step, each with its two features and a product visual.
// forceMount keeps every panel in the HTML so all six features stay indexable; the
// .panel[data-state="inactive"] rule hides the inactive ones instead of Radix.
export function FeatureSteps() {
  return <FeatureTabs defaultValue={STEPS[0].id} className="mb-14 gap-0">
    <TabsList variant="line" aria-label="Features by study step" className={`${s.list} grid w-full grid-cols-3 gap-6 rounded-none border-b p-0 group-data-horizontal/tabs:h-auto max-[600px]:gap-4`}>
      {STEPS.map((step, i) => <TabsTrigger key={step.id} value={step.id} className={triggerClass}><span>0{i + 1}</span>{step.label}<Arrow/></TabsTrigger>)}
    </TabsList>
    {STEPS.map(step => <TabsContent key={step.id} value={step.id} forceMount className={`${s.panel} focus-visible:outline-3 focus-visible:outline-offset-[5px] focus-visible:outline-ring`}>
      <div className={s.copy}>
        <h2>{step.title}</h2><p className={s.lede}>{step.description}</p>
        <div className={s.pair}>{FEATURES.filter(f => f.step === step.id).map(f => <article key={f.category} className={s.item}>
          <p className="note-type">{f.category}</p><h3>{f.title}</h3><p>{f.text}</p>
          <Link className="text-link" href={f.href}>Read the guide <Arrow/></Link>
        </article>)}</div>
      </div>
      <div className={s.visual}>{VISUALS[step.id]}</div>
    </TabsContent>)}
  </FeatureTabs>;
}
