import Image from "next/image";
import Link from "next/link";

export function NoteExample() {
  return <figure className="study-example">
    <Image src="/product/lesson.svg" width={720} height={405} sizes="(max-width: 600px) 85vw, 520px" alt="Illustrative loss curve with gradient descent steps toward a minimum"/>
    <Image src="/product/note.png" width={600} height={118} sizes="(max-width: 600px) 85vw, 520px" alt="Timestamped sample note: move against the gradient; the learning rate sets the step size"/>
    <figcaption>An original demonstration diagram and its sample timestamped note. <Link href="/examples/gradient-descent">Follow this example through to the finished PDF</Link>.</figcaption>
  </figure>;
}

export function SummaryExample() {
  return <figure className="study-example">
    <Image src="/product/summary.png" width={720} height={900} sizes="(max-width: 600px) 85vw, 520px" alt="Illustrative Clip Insights summary explaining gradient descent and the role of step size"/>
    <figcaption>Current summary interface with illustrative content. A fluent overview still needs to be checked against the lesson.</figcaption>
  </figure>;
}
