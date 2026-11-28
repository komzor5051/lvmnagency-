const contents = [
  "Профиль голоса",
  "Идеи и рубрики",
  "Сценарии и посты",
  "Редактура",
  "План на 4 недели",
];

export function ContentGuideCover({ className = "" }: { className?: string }) {
  return (
    <div className={`s-cover ${className}`} aria-hidden="true">
      <div className="s-cover-text">
        <p className="s-cover-name">Контент с ИИ за вечер</p>
        <p className="s-cover-what">PDF · 37 страниц + ZIP</p>
        <p className="s-cover-note">для ChatGPT или Claude</p>
      </div>
      <i className="s-cover-line" />
      <ul className="s-gcover-toc">
        {contents.map((title) => <li key={title}>{title}</li>)}
      </ul>
    </div>
  );
}
