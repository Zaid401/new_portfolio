"use client";
import { useState, type ReactNode } from "react";
import { Select, SelectItem } from "@/components/base/select/select";
import { cx } from "@/utils/cx";

/** A plain option (value = label) or a [value, label] pair. */
export type Option = string | readonly [value: string, label: string];

// React Aria keys can't be "", which "All …" options use; map it to this.
const EMPTY = "\u0000empty";

/**
 * BoardUI's Select for string options, in place of a native <select>.
 * With `name` it submits through a hidden input, so it works in plain forms
 * (including GET filter forms rendered on the server).
 */
export default function OptionSelect({
  options,
  name,
  label,
  placeholder,
  defaultValue = "",
  onChange,
  isRequired,
  className,
  triggerClassName,
  "aria-label": ariaLabel,
}: {
  options: readonly Option[];
  name?: string;
  label?: ReactNode;
  placeholder?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  isRequired?: boolean;
  className?: string;
  triggerClassName?: string;
  "aria-label"?: string;
}) {
  const pairs = options.map((o) =>
    typeof o === "string" ? ([o, o] as const) : o,
  );
  const known = pairs.some(([v]) => v === defaultValue);
  const [value, setValue] = useState(known ? defaultValue : "");
  const selected = pairs.some(([v]) => v === value) ? value || EMPTY : null;
  return (
    <>
      <Select
        aria-label={ariaLabel}
        label={label}
        placeholder={placeholder}
        isRequired={isRequired}
        selectedKey={selected}
        onSelectionChange={(key) => {
          const next = key === EMPTY ? "" : String(key ?? "");
          setValue(next);
          onChange?.(next);
        }}
        className={cx("pick", className)}
        triggerClassName={triggerClassName}
        // The popover portals to <body>, outside the page's .dark wrapper.
        popoverClassName="dark"
      >
        {pairs.map(([v, text]) => (
          <SelectItem key={v || EMPTY} id={v || EMPTY} textValue={text}>
            {text}
          </SelectItem>
        ))}
      </Select>
      {name && <input type="hidden" name={name} value={value} />}
    </>
  );
}
