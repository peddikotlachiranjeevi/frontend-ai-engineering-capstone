import ReadinessExperienceClient from "./experience-client";
import styles from "./page.module.css";

export const metadata = {
  title: "3D Readiness Core | Project Readiness Studio",
  description: "An interactive 3D project readiness core with material controls.",
};

export default function ThreeDExperiencePage() {
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <a className={styles.backLink} href="/">
            <span aria-hidden="true">←</span> Project Readiness Studio
          </a>
          <span className={styles.tag}>WEEK 7 / FE-AA2</span>
        </header>

        <section className={styles.hero}>
          <p className={styles.eyebrow}>INTERACTIVE 3D / MATERIAL LAB</p>
          <h1>
            Give your project
            <br />
            a <span>new dimension.</span>
          </h1>
          <p className={styles.intro}>
            Meet the Readiness Core: a small 3D object inspired by the data
            behind a project review. Rotate it, change its material, and
            activate its energy pulse.
          </p>
        </section>

        <ReadinessExperienceClient />

        <section className={styles.notes}>
          <div>
            <p className={styles.eyebrow}>BUILT RESPONSIBLY</p>
            <h2>Small scene. Real interaction.</h2>
            <p>
              The object is generated from lightweight geometry in the browser.
              No external 3D model or texture download is required.
            </p>
          </div>
          <div className={styles.noteCard}>
            <strong>Lazy loaded</strong>
            <p>The 3D canvas is imported only when its stage approaches the viewport.</p>
          </div>
          <div className={styles.noteCard}>
            <strong>Mobile aware</strong>
            <p>Touch orbit controls work on mobile, with device pixel ratio capped at 1.5.</p>
          </div>
          <div className={styles.noteCard}>
            <strong>Accessible fallback</strong>
            <p>Reduced-motion and low-power devices receive a static, still-customizable preview.</p>
          </div>
        </section>

        <footer className={styles.footer}>
          <span>FE-AA2 · Your First 3D Experience</span>
          <span>Frontend AI Engineering Capstone</span>
        </footer>
      </div>
    </main>
  );
}