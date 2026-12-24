export function AccentTitle({ text }: { text: string }) {
  const at = text.trimEnd().lastIndexOf(" ");
  if (at < 0) return <em>{text}</em>;
  return <>{text.slice(0, at + 1)}<em>{text.slice(at + 1)}</em></>;
}
