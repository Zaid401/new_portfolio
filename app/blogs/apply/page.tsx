import VerifiedSeal from "@/components/VerifiedSeal";

const steps = [
  [
    "Create an account",
    "Sign up with your name, a username and your email. It takes a minute.",
  ],
  [
    "Set up your profile",
    "Add a square avatar, a short bio and a link to your work.",
  ],
  [
    "Write",
    "Draft in the studio with live preview, Markdown import, banners and SEO fields.",
  ],
  [
    "Publish",
    "Publish straight away or schedule it. No approval queue, and you can unpublish any time.",
  ],
] as const;

const wanted = [
  "Lessons from something you actually did: a business, a career move, a habit that stuck",
  "Concrete steps, real numbers and honest examples over general advice",
  "Business, career growth, self growth, productivity, money, leadership or technology",
  "Original writing that hasn’t been published elsewhere",
];

const perks = [
  [
    "Your byline",
    "Your name, avatar, bio and website on every article you write.",
  ],
  [
    "Real readers",
    "Business owners, professionals and curious readers who come for practical guides.",
  ],
  [
    "Your own studio",
    "Drafts, scheduling, view and like counts for each article.",
  ],
  [
    "Verified badge",
    "Regular contributors earn the verified seal beside their name.",
  ],
] as const;

export default function WriterProgram() {
  return (
    <div className="pitch program">
      <a href="/blogs">← All stories</a>
      <small>Field Notes writer program</small>
      <h1>
        Join us as a blog writer<span>.</span>
      </h1>
      <p>
        Field Notes publishes practical lessons from real experience. If you’ve
        grown a business, changed careers, built a habit that stuck or solved a
        hard problem at work, other readers can learn from how you did it.
      </p>
      <div className="cta">
        <a className="glass action" href="/write/signup">
          Create writer account ↗
        </a>
        <a href="/write/signin">Already a writer? Sign in</a>
      </div>

      <section aria-labelledby="how">
        <h2 id="how">How it works</h2>
        <ol className="steps">
          {steps.map(([title, text]) => (
            <li key={title}>
              <b>{title}</b>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="guidelines" aria-labelledby="want">
        <h2 id="want">What we look for</h2>
        <ul className="checks">
          {wanted.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="get">
        <h2 id="get">What you get</h2>
        <div className="perks">
          {perks.map(([title, text]) => (
            <div key={title}>
              <b>
                {title}
                {title === "Verified badge" && <VerifiedSeal />}
              </b>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="start" className="start">
        <h2 id="start">
          Ready to write<span>?</span>
        </h2>
        <p>
          Create your account, set up your profile and publish your first
          article today.
        </p>
        <div className="cta">
          <a className="glass action" href="/write/signup">
            Create writer account ↗
          </a>
          <a href="/write/signin">Sign in</a>
        </div>
      </section>
    </div>
  );
}
