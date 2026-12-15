// The three glowing ribbons behind the hero. They are pre-rendered images
// (public/aurora, made from the original blurred SVG paths) because live SVG
// Gaussian blurs this large cost seconds of main-thread paint time on phones.
export default function Aurora() {
  return (
    <div className="aurora" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div key={i} className="wave" style={{ opacity: i === 0 ? 1 : 0.58 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative, stretched to fill */}
          <img
            src={"/aurora/wave-" + i + ".webp"}
            alt=""
            width={1000}
            height={625}
            decoding="async"
            fetchPriority="low"
          />
        </div>
      ))}
    </div>
  );
}
