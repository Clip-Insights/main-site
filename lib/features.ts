// Clip Insights features, grouped by the study step they belong to.
// Used by the Features page (components/feature-steps.tsx).
export type StepId = "capture" | "understand" | "keep";
export const FEATURES: { step: StepId; title: string; category: string; text: string; href: string; linkLabel: string }[] = [
  { step: "capture", title: "Notes with a place in the video.", category: "Timestamped notes", text: "Write your explanation beside the lesson and keep the playback time attached. Return to a timestamp whenever you want to revisit the explanation.", href: "/guides/notes-and-pdf-export", linkLabel: "How timestamped notes work" },
  { step: "capture", title: "The frame that explains it.", category: "Video screenshots", text: "Capture the current video frame when a diagram, slide or code example is worth keeping. Add your own explanation and include the image in your PDF.", href: "/guides/notes-and-pdf-export", linkLabel: "How video screenshots work" },
  { step: "understand", title: "A starting point for understanding.", category: "AI summary & key points", text: "Find the main ideas in a transcript-based summary, then use key points to plan what to revisit. Sign in to bring AI into your study session.", href: "/guides/ai-and-transcripts", linkLabel: "How AI summaries and key points work" },
  { step: "understand", title: "Ask about the part that matters.", category: "Video chat", text: "Ask a focused question about the video and work through its transcript with AI. Questions grounded in a specific concept are more useful than a request to explain everything.", href: "/guides/ai-and-transcripts", linkLabel: "How video chat works" },
  { step: "keep", title: "Study material you can take away.", category: "PDF downloads", text: "Export your screenshots and notes into a PDF. Review it offline, keep a backup, or use it as the starting point for your next study session.", href: "/guides/notes-and-pdf-export", linkLabel: "How PDF downloads work" },
  { step: "keep", title: "A home for your exported files.", category: "Web PDF library", text: "Sign in to upload a PDF from the extension and manage it in the web app. Keep your finished study documents together and return to them from another device.", href: "/guides/notes-and-pdf-export", linkLabel: "How the web PDF library works" },
];

export const STEPS: { id: StepId; label: string; title: string; description: string }[] = [
  { id: "capture", label: "Capture", title: "Keep the moment that matters.", description: "Save a useful frame and put the explanation in your own words. Each note keeps its place in the video." },
  { id: "understand", label: "Understand", title: "Give the ideas a second look.", description: "Start with a summary and key points from the available transcript. Ask a follow-up question when something needs more explanation." },
  { id: "keep", label: "Keep", title: "Take the useful parts with you.", description: "Bring your screenshots, notes, and generated insights together as a PDF you can open whenever you need it." },
];
