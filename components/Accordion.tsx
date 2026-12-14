import { Plus } from "lucide-react";

type AccordionProps = {
  id: string;
  title: string;
  items: string[][];
};

export default function Accordion({ id, title, items }: AccordionProps) {
  return (
    <section
      id={id}
      className="section accordion"
      aria-labelledby={id + "-title"}
    >
      <h2 data-rise id={id + "-title"}>
        {title}
        <span>.</span>
      </h2>
      {items.map(([label, answer], i) => (
        <details key={label} open={i === 0}>
          <summary>
            <small aria-hidden>{String(i + 1).padStart(2, "0")}</small>
            {label}
            <Plus aria-hidden />
          </summary>
          <div>
            <p>{answer}</p>
          </div>
        </details>
      ))}
    </section>
  );
}
