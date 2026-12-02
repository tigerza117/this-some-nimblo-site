import { lazy, Suspense, useEffect, useRef, useState } from "react";

const PrismScene = lazy(() => import("./scene/PrismScene"));

// TODO: replace with the real contact address
const CONTACT_EMAIL = "hello@example.com";

const platform = [
  {
    hue: "var(--red)",
    name: "Compute",
    text: "Containers, VMs and serverless on one control plane. Scale up on a spike, back down when it passes.",
  },
  {
    hue: "var(--green)",
    name: "Data",
    text: "Managed databases, object storage and backups that are tested, not just scheduled.",
  },
  {
    hue: "var(--blue)",
    name: "Delivery",
    text: "Pipelines, edge caching and observability wired in from day one, so releases stay boring.",
  },
];

const steps = [
  { n: "01", name: "Aim", text: "We sit with your team, map the workload and agree on what good looks like: cost, latency, uptime." },
  { n: "02", name: "Refract", text: "One brief becomes a full architecture. Every service gets a clear owner, budget and failure plan." },
  { n: "03", name: "Shine", text: "We ship it, watch it and tune it. You get one dashboard and one bill instead of ten." },
];

export default function App() {
  const hero = useRef<HTMLElement>(null);
  const [heroVisible, setHeroVisible] = useState(true);

  useEffect(() => {
    if (!hero.current) return;
    const io = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting), { threshold: 0 });
    io.observe(hero.current);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <header className="nav">
        <a className="brand" href="#top" aria-label="Nimblo home">
          <PrismMark />
          nimblo
        </a>
        <nav aria-label="Main">
          <a href="#platform">Platform</a>
          <a href="#approach">Approach</a>
          <a className="btn btn-small" href="#contact">
            Get in touch
          </a>
        </nav>
      </header>

      <main id="top">
        <section ref={hero} className="hero" aria-labelledby="hero-title">
          <div className="hero-canvas" aria-hidden="true">
            <Suspense fallback={null}>
              <PrismScene eventSource={hero} active={heroVisible} />
            </Suspense>
          </div>
          <div className="hero-copy">
            <h1 id="hero-title" className="sr-only">
              Nimblo
            </h1>
            <p className="eyebrow">Cloud, refracted.</p>
            <p className="lede">
              One beam of input. A full <span className="spectrum-text">spectrum</span> of infrastructure.
            </p>
            <div className="actions">
              <a className="btn" href="#contact">
                Start a project
              </a>
              <a className="btn btn-ghost" href="#approach">
                How it works
              </a>
            </div>
            <p className="hint">Move your cursor to steer the light</p>
          </div>
        </section>

        <section id="platform" className="section">
          <div className="section-head">
            <p className="eyebrow">Platform</p>
            <h2>Everything you run, split into clear parts.</h2>
          </div>
          <ul className="rows">
            {platform.map((p) => (
              <li key={p.name} className="row" style={{ "--hue": p.hue } as React.CSSProperties}>
                <h3>{p.name}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="approach" className="section">
          <div className="section-head">
            <p className="eyebrow">Approach</p>
            <h2>Light in. Spectrum out.</h2>
            <p className="muted">
              A prism doesn't add anything to light. It shows what was already there. That's how we work with your stack.
            </p>
          </div>
          <ol className="steps">
            {steps.map((s) => (
              <li key={s.n}>
                <span className="step-n">{s.n}</span>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="contact" className="section cta">
          <div className="spectrum-line" aria-hidden="true" />
          <h2>Bring us the light. We'll handle the spectrum.</h2>
          <p className="muted">Tell us what you're building. We reply within one business day.</p>
          <a className="btn" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </section>
      </main>

      <footer className="footer">
        <span>© {new Date().getFullYear()} Nimblo</span>
        <span className="muted">
          Prism scene adapted from{" "}
          <a href="https://github.com/pmndrs/examples/tree/main/examples/nextjs-prism" target="_blank" rel="noreferrer">
            pmndrs/examples
          </a>
        </span>
      </footer>
    </>
  );
}

function PrismMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="pm" x1="0" x2="1">
          <stop offset="0" stopColor="#ff4d4d" />
          <stop offset=".5" stopColor="#3cf08f" />
          <stop offset="1" stopColor="#8b6bff" />
        </linearGradient>
      </defs>
      <path d="M12 3 22 20H2Z" fill="none" stroke="url(#pm)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
