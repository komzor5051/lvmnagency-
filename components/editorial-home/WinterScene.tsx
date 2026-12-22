import type { CSSProperties } from "react";
import { WinterTree } from "./WinterTree";
import styles from "./WinterScene.module.css";

function Claude() {
  return (
    <svg viewBox="0 0 24 24" shapeRendering="crispEdges">
      <g fill="#d97757">
        <path className={styles.step} d="M6 19h2v5H6zM16 19h2v5h-2z" />
        <path className={styles.step} d="M10 19h2v5h-2zM20 19h2v5h-2z" />
        <g className={styles.body}>
          <path d="M2 14h4V9h11V7h4v1h1v12h-4v1H6v-3H2z" />
          <path className={styles.blink} fill="#201a16" d="M8 11h2v2H8zM18 10h2v2h-2z" />
          <path fill="#81837c" d="M11 0h12v8H11z" />
          <path fill="#fff" d="M12 1h10v6H12z" />
          <path fill="#bcc2b9" d="M12 1h1v1h2v1h4V2h2V1h1v2h-2v1h-6V3h-2z" />
          <path d="M16 3h2v2h-2z" />
        </g>
      </g>
    </svg>
  );
}

function Codex() {
  return (
    <svg viewBox="0 0 24 24" shapeRendering="crispEdges">
      <g fill="#171915">
        <path className={styles.step} d="M6 19h4v5H4v-2h2z" />
        <path className={styles.step} d="M15 19h4v5h-6v-2h2z" />
        <g className={styles.body}>
          <path d="M5 5h14v1h2v2h1v3h1v5h-2v2h-2v2H5v-2H3v-2H1v-5h1V8h1V6h2z" />
          <path fill="#fff" d="M5 7h14v1h1v8h-1v1H5v-1H4V8h1z" />
          <path fill="#c8d2cc" d="M18 8h2v8h-1v1H5v-1h13z" />
          <path d="M6 8h11v1h1v6H5V9h1z" />
          <g className={styles.prompt} fill="#fff">
            <path d="M7 9h2v1h1v1h1v1h-1v1H9v1H7v-1h1v-1h1v-1H8v-1H7z" />
            <path className={styles.cursor} d="M12 13h4v1h-4z" />
          </g>
          <path fill="#075537" d="M5 17h15v1h3v2h-4v1H6v-1H5z" />
          <path fill="#118451" d="M5 17h14v2H5zM19 18h4v1h-4z" />
          <path fill="#fff" d="M14 17h1v3h-1zM16 17h1v3h-1z" />
          <path d="M11 2h2v4h-2zM10 1h4v3h-4z" />
          <path fill="#087444" d="M11 1h2v2h-2z" />
        </g>
      </g>
    </svg>
  );
}

export function WinterScene() {
  return (
    <span className={styles.scene} aria-hidden="true">
      <span className={styles.lane}>
        <span className={styles.walker}><Claude /></span>
      </span>
      <WinterTree />
      <span className={styles.lane}>
        <span className={styles.walker}><Codex /></span>
      </span>
    </span>
  );
}

// Stagger each flake along its path so snow is already falling on first paint.
export function Snowfall({ portrait = false }: { portrait?: boolean }) {
  return (
    <div className={portrait ? styles.flurry : styles.snow} aria-hidden="true">
      {Array.from({ length: portrait ? 26 : 42 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 61 + 3) % 100}%`,
            "--drift": `${(i * 37) % 90 - 45}px`,
            animationDuration: `${9 + i % 8}s`,
            animationDelay: `-${(i * 7.31) % (9 + i % 8)}s`,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}
