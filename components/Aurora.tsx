const ribbons = [
  "M-100 510 C240 930 275 195 800 590 S1370 470 1720 350",
  "M-100 360 C260 850 420 295 820 600 S1460 835 1730 320",
  "M-100 750 C300 230 490 900 810 570 S1320 720 1690 495",
];
export default function Aurora() {
  return (
    <div className="aurora" aria-hidden>
      {ribbons.map((d, i) => (
        <div key={d} className="wave" style={{ opacity: i === 0 ? 1 : 0.58 }}>
          <svg viewBox="0 0 1600 1000" preserveAspectRatio="none">
            <defs>
              {[5, 22, 65].map((r) => (
                <filter
                  key={r}
                  id={"blur" + i + "-" + r}
                  x="-40%"
                  y="-100%"
                  width="180%"
                  height="300%"
                >
                  <feGaussianBlur stdDeviation={r} />
                </filter>
              ))}
            </defs>
            <g fill="none" stroke="#FF4D12">
              <path
                d={d}
                filter={"url(#blur" + i + "-65)"}
                strokeWidth="95"
                stroke="#ff3300"
              />
              <path d={d} filter={"url(#blur" + i + "-22)"} strokeWidth="48" />
              <path
                d={d}
                filter={"url(#blur" + i + "-5)"}
                strokeWidth="10"
                stroke="#ff8046"
              />
              {Array.from({ length: 24 }, (_, j) => (
                <path
                  key={j}
                  d={d}
                  transform={"translate(0 " + j * j * 0.11 + ")"}
                  strokeWidth=".8"
                  stroke="#ffa467"
                  opacity={0.35 - j * 0.014}
                />
              ))}
            </g>
          </svg>
        </div>
      ))}
    </div>
  );
}
