import Image from "next/image";
import Link from "next/link";
import { developerContacts } from "@/lib/contacts";
import styles from "@/app/landing.module.css";

// Compact trust strip for Home: the same five people as /contact (lib/contacts.ts),
// names and photos only. Profile links stay on /contact.
export function TeamStrip() {
  return <section id="team" className={`${styles.teamStrip} ${styles.wrap}`} aria-labelledby="team-title">
    <div>
      <h2 id="team-title">Built by 5 student developers.</h2>
      <p>Clip Insights began as a university final-year project. Questions or feedback go to the team.</p>
      <Link className="quiet-link" href="/contact">Meet the team and get in touch</Link>
    </div>
    <ul className={styles.teamList} aria-label="Clip Insights team">
      {developerContacts.map((person) => <li key={person.linkedin}>
        {person.avatar ? <Image src={person.avatar} alt="" width={40} height={40} className={styles.teamAvatar}/> : <span className={`${styles.teamAvatar} ${styles.teamInitials}`} aria-hidden="true">{person.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>}
        <span>{person.name}</span>
      </li>)}
    </ul>
  </section>;
}
