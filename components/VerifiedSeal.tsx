/** Verified badge drawn from /verified-seal-fill.svg as a mask, so it takes `color`. */
export default function VerifiedSeal({ size = "1.1em" }: { size?: string }) {
  return (
    <span
      role="img"
      aria-label="Verified"
      title="Verified"
      style={{
        display: "inline-block",
        flex: "none",
        width: size,
        height: size,
        verticalAlign: "-0.15em",
        marginInlineStart: "0.25em",
        backgroundColor: "var(--orange, currentColor)",
        mask: "url(/verified-seal-fill.svg) center / contain no-repeat",
        WebkitMask: "url(/verified-seal-fill.svg) center / contain no-repeat",
      }}
    />
  );
}
