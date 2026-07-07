import React from 'react';

function StatChip({ label, value, tone = 'blue' }) {
  return (
    <span className={`route-hero-stat tone-${tone}`}>
      <b>{value}</b>
      <small>{label}</small>
    </span>
  );
}

function FeatureTile({ title, text, tone = 'blue', icon = '•' }) {
  return (
    <div className={`route-hero-tile tone-${tone}`}>
      <span className="route-hero-tile-icon" aria-hidden="true">{icon}</span>
      <div>
        <strong>{title}</strong>
        <small>{text}</small>
      </div>
    </div>
  );
}

export default function RouteHero({ eyebrow, title, description, primary, secondary, stats = [], tiles = [], accent = 'blue', icon = 'BR', className = '' }) {
  return (
    <section className={`route-hero route-hero-${accent} ${className}`.trim()}>
      <div className="route-hero-copy">
        <div className="route-hero-brand brand-lockup-v2">
          <div className="route-hero-brand-tile">
            <img src="/logo-brian-english.png" alt="Brian English logo" />
          </div>
          <div className="route-hero-brand-copy">
            <span className="eyebrow">{eyebrow}</span>
            <strong>Brian English Studio</strong>
            <small>Material U · Windows Phone motion</small>
          </div>
          <div className={`route-hero-logo tone-${accent}`} aria-hidden="true">{icon}</div>
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="route-hero-actions">
          {primary ? <button className="primary" onClick={primary.onClick}>{primary.label}</button> : null}
          {secondary ? <button className="secondary" onClick={secondary.onClick}>{secondary.label}</button> : null}
        </div>
        {stats.length ? <div className="route-hero-stats">{stats.map((item) => <StatChip key={`${item.label}-${item.value}`} {...item} />)}</div> : null}
      </div>
      <div className="route-hero-visual">
        <div className="route-hero-board">
          <div className="route-hero-board-head">
            <span className="dot blue" />
            <span className="dot yellow" />
            <span className="dot green" />
            <strong>{title}</strong>
          </div>
          <div className="route-hero-board-grid">
            {tiles.slice(0, 4).map((tile) => <FeatureTile key={tile.title} {...tile} />)}
          </div>
        </div>
        <div className="route-hero-floating tone-purple slide-one">
          <span>{tiles[0]?.icon || 'GO'}</span>
          <strong>{tiles[0]?.title || 'Ready'}</strong>
          <small>{tiles[0]?.text || 'Module active'}</small>
        </div>
        <div className="route-hero-floating tone-teal second slide-two">
          <span>{tiles[1]?.icon || 'AI'}</span>
          <strong>{tiles[1]?.title || 'Live'}</strong>
          <small>{tiles[1]?.text || 'Fast workflow'}</small>
        </div>
      </div>
    </section>
  );
}
