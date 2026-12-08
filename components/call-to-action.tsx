import { InstallButton, ProofLine } from "./install-cta";
export function CallToAction() {
  return <section className="closing-cta container"><div><p className="eyebrow">YOUR NEXT VIDEO, WITH A PURPOSE</p><h2>Keep the part<br/>that clicks.</h2><p>Make room for the ideas you want to return to.</p></div><div><InstallButton/><ProofLine className="small-note"/><p className="small-note">For YouTube on desktop Chrome.</p></div></section>;
}
