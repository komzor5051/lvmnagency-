import styles from "./WinterTree.module.css";

export function WinterTree() {
  return (
    <svg viewBox="0 0 28 28" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#263b33" d="M12 22h5v6h-5z" />
      <path fill="#075537" d="M14 5h1v1h1v1h1v1h1v2h2v1h1v2h-3v1h3v1h1v1h2v2h-4v1h2v1h2v1h2v2h-3v1H6v-1H3v-2h2v-1h2v-1h2v-1H5v-2h2v-1h1v-1h3v-1H8v-2h1v-1h2V8h1V7h1V6h1z" />
      <path fill="#087444" d="M13 6h3v2h1v2h2v1h1v1H9v-1h1v-1h2V8h1zM11 13h6v1h2v1h2v1h1v1H7v-1h2v-1h2zM10 18h9v1h1v1h2v1h2v1H5v-1h2v-1h2v-1h1z" />
      <path fill="#d8e7e0" d="M12 7h2v1h-2zM10 9h3v1h-2v1H9v-1h1zM17 12h3v1h-3zM7 14h4v1H9v1H6v-1h1zM20 17h4v1h-4zM6 19h4v1H8v1H5v-1h1zM19 22h3v1h-3z" />

      <path fill="#075537" d="M14 0h1v1h1v1h2v1h-1v1h-1v1h1v1h-1V5h-3v1h-1V5h1V4h-1V3h-1V2h2V1h1z" />
      <path fill="#a0d6b7" d="M14 2h1v2h-1z" />
      <g fill="#fff">
        <path className={styles.lights} d="M15 9h2v2h-2zM10 15h2v2h-2zM18 19h2v2h-2z" />
        <path className={styles.lights} d="M12 11h1v1h-1zM16 14h2v2h-2zM10 20h2v2h-2zM14 18h1v1h-1z" />
      </g>

      <path fill="#087444" d="M2 23h8v5H2z" />
      <path fill="#fff" d="M4 21h1v1h2v-1h1v2H4zM5 23h2v5H5zM2 24h8v1H2z" />
      <path fill="#b0c8bd" d="M18 24h7v4h-7z" />
      <path fill="#263b33" d="M20 22h1v1h1v-1h1v2h-1v4h-1v-4h-1zM18 25h7v1h-7z" />
    </svg>
  );
}
