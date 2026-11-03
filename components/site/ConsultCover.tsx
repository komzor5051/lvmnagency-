// Обложка консультации: имя и формат слева, зелёная линия, моё фото справа.
// Одна на главной и на странице консультации.
export function ConsultCover({ className = "" }: { className?: string }) {
  return (
    <div className={`s-cover ${className}`} aria-hidden="true">
      <div className="s-cover-text">
        <p className="s-cover-name">Влад Лямин</p>
        <p className="s-cover-what">Консультация один на один</p>
        <p className="s-cover-note">час до работающей вещи</p>
      </div>
      <i className="s-cover-line" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/portrait-editorial.jpg" alt="" width="1012" height="1350" loading="lazy" />
    </div>
  );
}
