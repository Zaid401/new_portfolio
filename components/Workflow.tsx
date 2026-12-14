"use client";
import { useRef } from "react";
import { X, ArrowUpRight } from "lucide-react";
import { Roll } from "./Links";

export default function Workflow({
  title,
  steps,
}: {
  title: string;
  steps: [string, string][];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="glass action"
        onClick={() => dialog.current?.showModal()}
        aria-label={"View workflow for " + title}
      >
        <Roll text="View workflow" />
        <ArrowUpRight size={17} />
      </button>
      <dialog ref={dialog} aria-label={title}>
        <form method="dialog">
          <button aria-label="Close workflow">
            <X />
          </button>
        </form>
        <h4>{title}</h4>
        <ol>
          {steps.map(([name, text]) => (
            <li key={name}>
              <strong>{name}</strong>
              <div>{text}</div>
            </li>
          ))}
        </ol>
      </dialog>
    </>
  );
}
