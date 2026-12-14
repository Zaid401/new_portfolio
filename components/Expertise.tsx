import { ArrowUpRight } from "lucide-react";
import { services } from "../content/portfolio";
import "./expertise.css";

export default function Expertise() {
  return (
    <section id="expertise" aria-labelledby="expertise-title">
      <div className="expertise-intro">
        <div data-rise>
          <h2 id="expertise-title">
            What’s taking up
            <br />
            your team’s time<span>?</span>
          </h2>
          <p>
            Maybe you’re chasing leads across spreadsheets, planning posts at
            the last minute, or trying to turn an idea into an app. Tell me
            where you’re stuck. I’ll help you work out what to simplify, what to
            automate and what’s worth building.
          </p>
        </div>
      </div>
      <div className="service-scroll">
        <div className="expertise-stage">
          <div className="service-entry">
            <div className="service-track">
              {services.map(([title, description, ...items], index) => (
                <article className="service" key={title}>
                  <div className="service-top">
                    <span>0{index + 1}</span>
                    <a
                      aria-label={"Enquire about " + title}
                      href={"/contact?service=" + encodeURIComponent(title)}
                    >
                      <ArrowUpRight />
                    </a>
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <ul>
                    {items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
