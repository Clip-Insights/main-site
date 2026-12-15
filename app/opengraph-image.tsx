import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { Bulb, Plane, Underline } from "@/components/home/sketches";

export const alt = "Clip Insights — Turn YouTube videos into study notes.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  // ImageResponse needs WOFF, while the browser loads the smaller Inter WOFF2 files.
  const [inter, newsreader, logo] = await Promise.all([
    readFile(join(process.cwd(), "public/fonts/inter-og.woff")),
    readFile(join(process.cwd(), "public/fonts/newsreader-italic.woff")),
    readFile(join(process.cwd(), "public/logo-light.svg")),
  ]);

  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      backgroundImage: "linear-gradient(white, #edf1ff)", color: "#16171d",
      width: "100%", height: "100%", fontFamily: "Inter", fontWeight: 600,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 38, letterSpacing: -2, marginBottom: 65 }}>
        <div style={{ width: 52, height: 52, backgroundImage: `url(data:image/svg+xml;base64,${logo.toString("base64")})`, backgroundSize: "52px 52px" }}/>
        clipinsights<span style={{ color: "#4054ed", marginLeft: -12 }}>.</span>
      </div>
      <div style={{ display: "flex", fontSize: 88, lineHeight: 1.07, letterSpacing: -5 }}>Turn YouTube videos</div>
      <div style={{ display: "flex", fontSize: 88, letterSpacing: -5, alignItems: "center" }}>
        into
        <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: 98, marginLeft: 20, color: "#4054ed", letterSpacing: -4 }}>
          study notes.
          <Underline width={425} height={21} fill="#4054ed" style={{ position: "absolute", bottom: -9, left: 5 }}/>
        </div>
      </div>
      <Plane width={176} height={144} style={{ position: "absolute", left: 36, top: 316 }}/>
      <Bulb width={108} height={115} style={{ position: "absolute", right: 73, top: 306 }}/>
      <div style={{ display: "flex", marginTop: 74, fontSize: 24, color: "#555865", letterSpacing: -.6 }}>
        Screenshots · Timestamped notes · AI chat · PDF export
      </div>
    </div>, {
      ...size,
      fonts: [
        { name: "Inter", data: inter, weight: 600 },
        { name: "Newsreader", data: newsreader, weight: 500 },
      ],
    },
  );
}
