import React, { useState } from 'react'

function Slide({ slide }) {
  if (slide.kind === 'title') {
    return (
      <div className="slide slide--title">
        <span className="slide__mark mono">DECK</span>
        <h3>{slide.heading}</h3>
        <p>{slide.body}</p>
      </div>
    )
  }
  if (slide.kind === 'ask') {
    return (
      <div className="slide slide--ask">
        <h3>{slide.heading}</h3>
        <p>{slide.body}</p>
      </div>
    )
  }
  return (
    <div className="slide">
      <h3>{slide.heading}</h3>
      <ul>
        {slide.bullets.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>
    </div>
  )
}

export default function DeckPreview({ deck, generating }) {
  const [active, setActive] = useState(0)

  if (generating) {
    return (
      <section className="panel panel--preview">
        <header className="panel__header">
          <span className="eyebrow mono">02 — pitch deck</span>
          <h2>Compiling your deck…</h2>
        </header>
        <div className="deck-skeleton">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="deck-skeleton__slide" style={{ animationDelay: `${i * 120}ms` }} />
          ))}
        </div>
      </section>
    )
  }

  if (!deck) {
    return (
      <section className="panel panel--preview panel--waiting">
        <header className="panel__header">
          <span className="eyebrow mono">02 — pitch deck</span>
          <h2>Waiting on source material</h2>
          <p className="panel__sub">
            Once payment is authorized, your slides will typeset here — title, problem,
            solution, features, stack, and the ask.
          </p>
        </header>
        <div className="deck-placeholder" aria-hidden="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="deck-placeholder__card" />
          ))}
        </div>
      </section>
    )
  }

  const slide = deck.slides[active]

  return (
    <section className="panel panel--preview">
      <header className="panel__header">
        <span className="eyebrow mono">02 — pitch deck</span>
        <h2>{deck.title}</h2>
        <p className="panel__sub">{deck.tagline}</p>
      </header>

      <div className="deck-stage">
        <Slide slide={slide} />
      </div>

      <div className="deck-nav">
        {deck.slides.map((s, i) => (
          <button
            key={i}
            type="button"
            className={`deck-nav__dot ${i === active ? 'deck-nav__dot--active' : ''}`}
            onClick={() => setActive(i)}
            aria-label={`Slide ${i + 1}: ${s.heading}`}
            title={s.heading}
          />
        ))}
      </div>

      <div className="deck-actions">
        <button type="button" className="ghost-btn" disabled>
          ↓ export .pptx
        </button>
        <button type="button" className="ghost-btn" disabled>
          share link
        </button>
      </div>
    </section>
  )
}
