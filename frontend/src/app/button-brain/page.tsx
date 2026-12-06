import { StatefulActionButton } from "@/components/stateful-action-button";
import styles from "./page.module.css";

const states = [
  "Idle",
  "Hover / focus",
  "Loading",
  "Success",
  "Error",
];

export default function ButtonBrainPage() {
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <a href="/" className={styles.backLink}>
            <span aria-hidden="true">←</span> Project Readiness Studio
          </a>
          <span className={styles.headerTag}>WEEK 6 / FE-AA1</span>
        </header>

        <section className={styles.hero}>
          <p className={styles.eyebrow}>MOTION & STATE MICRO-INTERACTIONS</p>
          <h1>
            Buttons with a <span>brain.</span>
          </h1>
          <p className={styles.intro}>
            A button should never leave you guessing. Explore a small state
            machine that communicates every action with intentional motion,
            clear labels, and accessible feedback.
          </p>

          <ol className={styles.stateTrack} aria-label="Button lifecycle">
            {states.map((state, index) => (
              <li key={state}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {state}
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.playground}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>INTERACTIVE PLAYGROUND</p>
              <h2>Same motion language. Different outcomes.</h2>
            </div>
            <p className={styles.hint}>Activate each button to replay its flow.</p>
          </div>

          <div className={styles.demoGrid}>
            <article className={styles.demoCard}>
              <span className={styles.cardNumber}>01 / SUCCESS PATH</span>
              <div>
                <h3>Message sent</h3>
                <p>
                  A simulated request completes successfully. The checkmark
                  appears before the button returns to idle.
                </p>
              </div>
              <div className={styles.buttonArea}>
                <StatefulActionButton outcome="success" label="Send message" />
              </div>
              <span className={styles.cardFoot}>Expected result: success</span>
            </article>

            <article className={styles.demoCard}>
              <span className={styles.cardNumber}>02 / ERROR PATH</span>
              <div>
                <h3>Deployment failed</h3>
                <p>
                  A simulated failure changes the color, shakes the alert
                  icon once, and offers a retry label.
                </p>
              </div>
              <div className={styles.buttonArea}>
                <StatefulActionButton outcome="error" label="Deploy project" />
              </div>
              <span className={styles.cardFoot}>Expected result: retry</span>
            </article>

            <article className={`${styles.demoCard} ${styles.disabledCard}`}>
              <span className={styles.cardNumber}>03 / DISABLED BONUS</span>
              <div>
                <h3>Unavailable action</h3>
                <p>
                  A disabled button keeps its meaning visible while clearly
                  communicating that it cannot be activated.
                </p>
              </div>
              <div className={styles.buttonArea}>
                <StatefulActionButton
                  outcome="success"
                  label="Save changes"
                  disabled
                />
              </div>
              <span className={styles.cardFoot}>Expected result: unavailable</span>
            </article>
          </div>
        </section>

        <section className={styles.motionNotes}>
          <div className={styles.notesIntro}>
            <p className={styles.eyebrow}>MOTION NOTES</p>
            <h2>Every millisecond has a job.</h2>
            <p>
              The button keeps a stable footprint. State changes animate
              opacity and transforms instead of changing width or layout.
            </p>
          </div>

          <div className={styles.note}>
            <strong>180ms</strong>
            <span>Hover and press</span>
            <p>
              A responsive cubic-bezier curve gives the button a small lift
              without making the interaction feel slow.
            </p>
          </div>

          <div className={styles.note}>
            <strong>220ms</strong>
            <span>Label and state color</span>
            <p>
              Ease-out opacity and vertical movement make the new label
              readable while keeping the response immediate.
            </p>
          </div>

          <div className={styles.note}>
            <strong>800ms</strong>
            <span>Loading indicator</span>
            <p>
              A linear transform rotation gives the spinner a steady rhythm.
              Success and error feedback remains visible for 1.55 seconds.
            </p>
          </div>
        </section>

        <footer className={styles.footer}>
          <span>FE-AA1 · Buttons with a Brain</span>
          <span>Built for Frontend AI Engineering</span>
        </footer>
      </div>
    </main>
  );
}