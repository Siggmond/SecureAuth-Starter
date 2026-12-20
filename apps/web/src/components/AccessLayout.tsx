import type { ReactNode } from "react";

function Fingerprint() {
  // Split the ridges at different points so the whorl opens around the keyhole.
  return (
    <svg aria-hidden="true" viewBox="0 0 600 640" fill="none" stroke="currentColor" strokeLinecap="round">
      <path strokeWidth="2" opacity=".7" d="M42 86V52H76 M524 52H558V86 M558 554V588H524 M76 588H42V554" />
      <g transform="rotate(24 300 320)" strokeWidth="6.2">
        {Array.from({ length: 16 }, (_, index) => {
          const r = 55 + index * 10.1;
          const y = 294 - r;
          const tail = 494 + 82 * Math.cos((index - 4) / 8);
          const ridge = `M${300 - r} ${tail - 49} C${337 - r} ${tail - 124} ${300 - r} 392 ${300 - r} 296 C${300 - r} ${y + r * 0.4} ${300 - r * 0.56} ${y} 300 ${y} C${300 + r * 0.56} ${y} ${300 + r} ${y + r * 0.42} ${300 + r} 296 C${300 + r} 415 ${338 + r} ${tail - 86} ${300 + r} ${tail - 10}`;
          const gap = 8 + ((index * 13) % 17);
          const start = 3 + index * 1.6;
          return (
            <path
              key={index}
              d={ridge}
              pathLength="1000"
              strokeDasharray={`${185 + start} ${index % 4 === 0 ? gap : 0} ${267 + index * 3} ${index % 5 === 1 ? 24 : 0} ${237 - index * 1.6} ${index % 4 === 2 ? 36 : 0} 400`}
            />
          );
        })}
        {Array.from({ length: 9 }, (_, i) => {
          const x = 260 + i * 10;
          return (
            <path
              key={i}
              d={`M${x} ${375 - Math.abs(i - 4) * 8} C${x + 2} 425 ${x + 37} 504 ${x - 3} ${571 - 3 * Math.abs(i - 4)}`}
            />
          );
        })}
      </g>
      <path
        fill="currentColor"
        stroke="none"
        d="M300 258a30 30 0 0 0-15.8 55.5L270 348h60l-14.2-34.5A30 30 0 0 0 300 258Z"
      />
    </svg>
  );
}

export function AccessLayout({ children }: { children: ReactNode }) {
  return (
    <main className="access">
      <div className="entry">{children}</div>
      <aside className="art" aria-hidden="true">
        <Fingerprint />
      </aside>
    </main>
  );
}
