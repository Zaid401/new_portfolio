import Image from "next/image";

const platforms = [
  "Adobe",
  "Google",
  "Stripe",
  "Telegram",
  "Discord",
  "Pinterest",
  "Reddit",
];

export default function Platforms() {
  return (
    <section id="platforms" aria-labelledby="platform-title">
      <div className="platform-stage">
        <h2 id="platform-title">
          I connect the tools
          <br />
          your team already uses<span>.</span>
        </h2>
        <ul aria-label="Platforms">
          {platforms.map((name) => (
            <li key={name} className={name.toLowerCase()}>
              <Image
                src={"/trustedByLogo/" + name.toLowerCase() + ".svg"}
                alt={name}
                width={200}
                height={90}
                unoptimized
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
