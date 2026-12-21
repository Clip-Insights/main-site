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

// The list variant resets the active fill, so the fill is set with the same variant prefixes.
const triggerClass = "h-auto min-h-12 justify-center gap-3 rounded-full border-0 px-3 py-2 text-center text-[15px] font-semibold whitespace-normal text-muted-foreground after:hidden hover:text-foreground focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring group-data-[variant=line]/tabs-list:data-active:bg-primary dark:group-data-[variant=line]/tabs-list:data-active:bg-primary data-active:text-primary-foreground dark:data-active:text-primary-foreground data-active:hover:text-primary-foreground dark:data-active:hover:text-primary-foreground max-[600px]:min-h-11 max-[600px]:flex-col max-[600px]:gap-0 max-[600px]:rounded-2xl max-[600px]:px-1 max-[600px]:text-[13px] max-[600px]:leading-tight [&>span]:text-xs [&>span]:font-normal";

// Features page body: one tab per study step, each with its two features and a product visual.
// forceMount keeps every panel in the HTML so all six features stay indexable; the
// .panel[data-state="inactive"] rule hides the inactive ones instead of Radix.
export function FeatureSteps() {
  return <FeatureTabs defaultValue={STEPS[0].id} className="mb-14 gap-0">
    <TabsList variant="line" aria-label="Features by study step" className={`${s.list} grid w-full grid-cols-3 gap-1 border bg-muted p-1 data-[variant=line]:rounded-full group-data-horizontal/tabs:h-auto max-[600px]:data-[variant=line]:rounded-[20px]`}>
      {STEPS.map((step, i) => <TabsTrigger key={step.id} value={step.id} className={triggerClass}><span>0{i + 1}</span>{step.label}</TabsTrigger>)}
    </TabsList>
    {STEPS.map(step => <TabsContent key={step.id} value={step.id} forceMount className={`${s.panel} focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-[5px] focus-visible:outline-ring`}>
      <div className={s.copy}>
        <h2>{step.title}</h2><p className={s.lede}>{step.description}</p>
        <div className={s.pair}>{FEATURES.filter(f => f.step === step.id).map(f => <article key={f.category} className={s.item}>
          <h3>{f.category}: {f.title.charAt(0).toLowerCase() + f.title.slice(1)}</h3><p>{f.text}</p>
          <Link className="text-link" href={f.href}>{f.linkLabel} <Arrow/></Link>
        </article>)}</div>
      </div>
      <div className={s.visual}>{VISUALS[step.id]}</div>
    </TabsContent>)}
  </FeatureTabs>;
}
