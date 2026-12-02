import "../styles/about.css";

const STEPS = [
  {
    title: "Paste or import a file",
    desc: "JavaScript, Python, Java, C and C++ files up to 50,000 characters."
  },
  {
    title: "The code is reviewed",
    desc: "Google Gemini reviews it with a strict prompt: report real bugs, edge cases and performance problems, and change only what needs changing."
  },
  {
    title: "See exactly what changed",
    desc: "You get a score, findings with line numbers, complexity before and after, and the full corrected file with changed lines highlighted."
  }
];

const STACK = [
  ["Frontend", "React 19, Vite, CodeMirror"],
  ["API", "Express on Vercel serverless functions"],
  ["Auth and data", "Supabase Auth and Postgres with row-level security"],
  ["AI model", "Google Gemini with a JSON response schema"]
];

export function About({ onBack }) {
  return (
    <div className="about-container">
      <div className="about-content">
        <header className="about-header">
          <h1 className="about-title">About CodeSage</h1>
          <p className="about-subtitle">
            CodeSage is an AI code reviewer for single files. It looks for the problems a careful senior engineer would flag in a code review, and shows the smallest change that fixes each one.
          </p>
        </header>

        <section className="about-section" aria-labelledby="about-how">
          <h2 id="about-how">How it works</h2>
          <ol className="about-steps">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <span className="about-step-num">{index + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="about-section" aria-labelledby="about-limits">
          <h2 id="about-limits">Good to know</h2>
          <ul className="about-list">
            <li>It reviews one file at a time, so it can't see how the file is used elsewhere in your project.</li>
            <li>AI reviews can be wrong. Treat every suggestion like a comment from a teammate and check it before you merge.</li>
            <li>If your code is already fine, CodeSage says so instead of inventing changes.</li>
          </ul>
        </section>

        <section className="about-section" aria-labelledby="about-stack">
          <h2 id="about-stack">Built with</h2>
          <dl className="about-stack">
            {STACK.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <footer className="about-footer">
          <button type="button" className="about-back-btn" onClick={onBack}>
            Back to home
          </button>
        </footer>
      </div>
    </div>
  );
}
