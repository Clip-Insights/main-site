import Link from "next/link";
import { ExtPanel, SampleNote, SummaryView } from "@/components/hero/ext-panel";
import { Slide } from "@/components/hero/lesson";

export function NoteExample() {
  return <figure className="study-example">
    <div className="study-example-stack"><Slide seconds={31} thumbnail/><SampleNote/></div>
    <figcaption>A captured slide from a Saturn lesson and its timestamped note. <Link href="/examples/saturn">Follow this example through to the finished PDF</Link>.</figcaption>
  </figure>;
}

export function SummaryExample() {
  return <figure className="study-example">
    <div className="study-example-panel"><ExtPanel chatView={<SummaryView/>}/></div>
    <span className="sr-only">The Clip Insights summary view with an illustrative summary of a Saturn lesson. A giant made of gas: Saturn is the sixth planet from the Sun and the second largest, after Jupiter. Like the Sun, it is made mostly of hydrogen and helium. Rings of ice and rock: From far away the rings look like solid bands. Up close they are billions of separate pieces of ice and rock, from grains of dust to chunks as big as a house.</span>
    <figcaption>Current summary interface with illustrative content. A fluent overview still needs to be checked against the lesson.</figcaption>
  </figure>;
}
