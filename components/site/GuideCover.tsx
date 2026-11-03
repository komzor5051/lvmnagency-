// Обложка гайда «Claude как рабочий инструмент»: название и формат слева,
// зелёная линия, справа кусок настоящего оглавления.
const chapters = [
  { n: "1", t: "Настройка Projects" },
  { n: "2", t: "Скиллы и команды" },
  { n: "3", t: "Автоматизации и петли" },
  { n: "4", t: "Голос бренда" },
  { n: "7", t: "База знаний" },
  { n: "RU", t: "Доступ из России" },
];

export function GuideCover({ className = "" }: { className?: string }) {
  return (
    <div className={`s-cover ${className}`} aria-hidden="true">
      <div className="s-cover-text">
        <p className="s-cover-name">Claude как рабочий инструмент</p>
        <p className="s-cover-what">Гайд · 128 страниц · 11 систем</p>
        <p className="s-cover-note">и AI-версия файла для Claude</p>
      </div>
      <i className="s-cover-line" />
      <ul className="s-gcover-toc">
        {chapters.map((c) => (
          <li key={c.n}>
            {c.t}
            <span>{c.n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
