# Landing page design and assets

The homepage demonstrates a YouTube study session with a short Saturn lesson. The same lesson runs through the Features, YouTube notes and blog visuals, and `/examples/saturn` follows it to a real export from the extension.

## Page structure

- `app/page.tsx` sets the homepage metadata, structured data, and local display fonts. The layout loads Inter for the whole site.
- `components/home/sections.tsx` renders the introduction (an eyebrow, headline, install link and trust row; two columns from 1024px, with the live demo on the right, a taller hero with a grid of up to 1180px from 1200px, framed by the plane, stars, bulb and burst sketches; stacked below 1024px), installation links, three steps, sample PDF, library sign-up, FAQ, and closing section. The team strip uses the same profiles as Contact.
- `app/landing.module.css` styles the homepage. The header is shared, so its height also determines the sticky tab offset on the Features page.
- `components/home/sketches.tsx` supplies the plane, bulb, stars, burst, and underline used by the homepage and its social card in `app/opengraph-image.tsx`. The image renderer needs WOFF fonts. The font licenses are in `public/fonts/`.
- The store rating comes from `lib/site.config.ts`. Install and account links use the placement tags in `lib/site.ts`. Touch devices without hover get "Sign up free" first, then a matching outline "Share install link" button (one label in every browser; it shares or copies, and if copying fails the link stays on the page, selectable, until "Done"), a line on what the free account adds and that notes need none, and the store rating. On desktop the hero rating shows its review count, with "No sign-up needed for notes" and "Runs only on YouTube · Privacy" below it; the closing section adds the next step after installing. Section headings stay a step below the hero headline, and only the hero and closing headings use the italic accent word.

## Interactive lesson

`components/hero/hero-live.tsx` plays a scripted demo beside a copy of the extension panel (`components/hero/ext-panel.tsx`, which mirrors `chrome-extension/src/ui/components/MainView.tsx` and `features/chat/ChatView.tsx`). A snapshot of the Saturn lesson flies into the panel, a note is typed and added, Clip Bot answers a question, then Download is pressed and the exported PDF (`/product/study-export.png`) comes out over the lesson. The demo rests there, on the thing the learner keeps. Every state comes from one clock, so the Snapshot, Note, Chat and PDF chapters seek it, and Pause and Replay stop or restart it. It plays when scrolled into view and pauses when out of it; with reduced motion it starts paused on the finished note, chapters jump to their finished state, and Replay becomes "Reset demo", which returns to that opening state. The caption under the demo changes with the chapter (notes, what chat needs, and what the PDF holds — notes, screenshots and any summary — needing no account); the lines share one grid cell and the NASA source sits on its own line, so nothing moves. On phones the chapter controls and a "See it in action" label sit above the player; tapping a chapter scrolls the changing part (the player for Snapshot and PDF, the panel for Note and Chat) into view below the sticky header when it isn't mostly visible, jumping instantly with reduced motion. The lesson uses [NASA’s Saturn facts](https://science.nasa.gov/saturn/facts/) and the slide data in `components/hero/lesson.tsx`. Keep the panel in step with the extension when its buttons or labels change.

`components/hero/ext-panel.tsx` also exports the static panel, summary and note used on other pages. The note, question and answer live in `components/hero/saturn-chat.ts`, shared with the Features page chat (`components/home/ai-chat-live.tsx`). Panel timestamps use the extension's format, so 31 seconds reads `31`. All content is written in advance; the demo makes no requests to the extension, account, or AI services.

The demo is hidden when printing. The sample PDF section links to `public/sample-notes.pdf`, a three-page Saturn export made with the extension's own `generatePdf`; `public/product/study-export.png` and `sample-export-page-2.png` are its first two pages. Update the PDF and page previews together when the exporter changes.

In the actual extension, local study material clears after five days. Users can download a PDF or sign in and manually upload it to their library. AI needs sign-in, an available transcript, a connection, and remaining plan allowance.

## Review

Run `npm run lint`, `npm test`, and `npm run build`. Start the production preview with `npm run preview`, then check it with `npm run check:seo -- http://localhost:3001` and `node scripts/check-links.mjs`.

Check the desktop and touch calls to action, keyboard navigation of the demo chapters, pause and replay, autoplay when scrolled into view, reduced motion, mobile menu anchors, FAQ disclosures, and the sample PDF.

## Illustration source

The built-in image generator created the Saturn illustration. The optimized file is `public/product/saturn.webp`. The presentation draws all text and controls separately. The original generation prompt follows.

```text
Use case: scientific-educational. Asset type: cinematic background art for a widescreen 16:9 astronomy lecture title card. No text whatsoever. Make a gorgeous, instantly recognizable single image of the planet Saturn floating majestically on the RIGHT in a star-sprinkled rich midnight indigo space sky. The actual sphere is very large, its center at 72% across horizontally and 47% down the composition and its diameter 64% of frame HEIGHT. Saturn is three dimensional, tactile and very detailed with creamy golden peach and apricot colored cloud bands with touches of ochre, dramatic shadow on the lower right of the ball, and bright thin sharply defined numerous concentric ivory rings, with a striking steep diagonal tilt from lower left up to upper right, extending past the right edge. Beautiful soft rim light. The left 40% of the frame is quiet, very dark deep midnight navy blue negative space just with scattered tiny pinpoint stars for later text overlay. A few very subtle blue-violet milky way dust clouds only near the right edges. Fine analog film grain. Art direction: high-end, dreamily beautiful, photorealistic NASA space photograph meets an art-directed vintage science magazine cover, sophisticated color grading, sharp and luminous. Only Saturn, small stars and space. Full bleed. No sun, no horizon, no text, no diagrams or arrows, no borders, no watermark, no other planets or objects.
```
