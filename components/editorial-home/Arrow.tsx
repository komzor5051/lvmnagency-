export function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={down ? "M12 3v18m-7-7 7 7 7-7" : "M5 19 19 5M6 5h13v13"} />
    </svg>
  );
}
