const contents = [
  "Профиль голоса",
  "Идеи и рубрики",
  "Сценарии и посты",
  "План на 4 недели",
  "Монтаж: 7 команд",
];

export function ContentGuideCover({ className = "" }: { className?: string }) {
  return (
    <div className={`s-cover ${className}`} aria-hidden="true">
      <div className="s-cover-text">
        <p className="s-cover-name">Контент с ИИ за вечер</p>
        <p className="s-cover-what">PDF · 56 страниц + ZIP</p>
        <p className="s-cover-note">контент и монтаж рилсов</p>
      </div>
      <i className="s-cover-line" />
      <ul className="s-gcover-toc">
        {contents.map((title) => <li key={title}>{title}</li>)}
      </ul>
    </div>
  );
}
