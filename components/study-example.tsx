import Image from "next/image";

export function StudyExample() {
  return <figure className="study-example">
    <Image src="/product/study-export.png" width={990} height={1400} sizes="(max-width: 600px) 85vw, 520px" alt="Example gradient descent PDF with a summary, key points, a captured diagram and timestamped notes"/>
    <figcaption>First page of the current three-page example export. Sample study content is illustrative. <a href="/sample-notes.pdf">Open the complete PDF</a>.</figcaption>
  </figure>;
}
