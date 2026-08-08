import React from 'react'

export default function Header() {
  return (
    <header className="site-head">
      <div className="site-head__brand">
        <span className="site-head__mark" aria-hidden="true">§</span>
        <div>
          <span className="site-head__name">Ledger &amp; Deck</span>
          <span className="site-head__tag mono">README → pitch deck, paid per call</span>
        </div>
      </div>
      <div className="site-head__status">
        <span className="dot dot--teal" aria-hidden="true" />
        <span className="mono">x402 endpoint live · algorand testnet</span>
      </div>
    </header>
  )
}
