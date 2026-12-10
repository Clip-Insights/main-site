import { TESTIMONIALS } from "@/lib/site.config";

// Renders only when real testimonials exist in lib/site.config.ts.
export function Testimonials() {
  if (TESTIMONIALS.length === 0) return null;
  return <section className="testimonials container" aria-labelledby="testimonials-title">
    <h2 id="testimonials-title">What students say</h2>
    <ul>
      {TESTIMONIALS.map((item) => <li key={item.name}>
        <figure>
          <blockquote><p>{item.quote}</p></blockquote>
          <figcaption>{item.name}{item.context && <span>{item.context}</span>}</figcaption>
        </figure>
      </li>)}
    </ul>
  </section>;
}
