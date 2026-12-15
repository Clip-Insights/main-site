import { ClosingSection } from "@/components/home/sections";
import styles from "@/app/landing.module.css";

// The home page's closing call to action, so every page ends the same way.
export function CallToAction() {
  return <div className={styles.landing}><ClosingSection/></div>;
}
