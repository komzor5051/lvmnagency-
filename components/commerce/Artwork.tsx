import Image from "next/image";
import { inner, outer } from "@/components/orbit/tools";

const tools = [...inner, ...outer];

export function Marks({ names }: { names: string[] }) {
  return (
    <span className="cm-marks">
      {names.map(name => {
        const tool = tools.find(t => t.name === name);
        return tool && <svg key={name} role="img" aria-label={name} fill={tool.color} viewBox="0 0 24 24">
          <title>{name}</title><path d={tool.d} />
        </svg>;
      })}
    </span>
  );
}

export function Artwork({ id }: { id: string }) {
  const club = id === "system";
  const guide = id === "guide";
  return (
    <div className={`cm-art cm-${id}`} aria-hidden="true">
      {id === "consultation" ? (
        <Image src="/portrait-editorial.jpg" alt="" fill sizes="(min-width: 900px) 42vw, 100vw" />
      ) : (
        <div className={club ? "cm-seal" : "cm-book"}>
          {!club && <small>Влад Лямин</small>}
          <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth=".65">
            {Array.from({ length: 32 }, (_, i) =>
              <ellipse key={i} cx="60" cy="60" rx="57" ry={club ? 36 : guide ? 12 : 24} transform={`rotate(${i * 5.625} 60 60)`} />
            )}
          </svg>
          <span>{club ? "Система" : guide ? "Claude как рабочий инструмент" : "Контент с ИИ за вечер"}</span>
        </div>
      )}
    </div>
  );
}
