export function SocialCard({ title, label }: { title: string; label: string }) {
  return <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: "#f6f5f1", color: "#202331", padding: "56px 64px", fontFamily: "sans-serif" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28 }}><span>clipinsights.</span><span style={{ fontSize: 18, color: "#626571" }}>clipinsights.org</span></div>
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}><span style={{ display: "flex", color: "#2d3cc1", fontSize: 20, textTransform: "uppercase", letterSpacing: 2 }}>{label}</span><span style={{ display: "flex", fontSize: title.length > 85 ? 48 : 60, fontWeight: 600, lineHeight: 1.15, letterSpacing: -2 }}>{title}</span></div>
    <div style={{ display: "flex", borderTop: "1px solid #deded9", paddingTop: 24, fontSize: 22, color: "#626571" }}>YouTube notes · Screenshots · Study PDFs</div>
  </div>;
}
