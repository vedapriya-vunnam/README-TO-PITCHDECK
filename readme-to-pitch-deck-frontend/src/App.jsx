import React, { useState } from 'react'

import Header from './components/Header.jsx'
import InputPanel from './components/InputPanel.jsx'
import DeckPreview from './components/DeckPreview.jsx'
import LedgerReceipt from './components/LedgerReceipt.jsx'
import PaymentStamp from './components/PaymentStamp.jsx'

import { generateDeckWithX402 } from './lib/x402Client.js'

import './styles.css'

export default function App() {
  const [entries, setEntries] = useState([])
  const [phase, setPhase] = useState('idle')
  const [deck, setDeck] = useState(null)

  const [stampPhase, setStampPhase] = useState(null)
  const [challenge, setChallenge] = useState(null)
  const [proof, setProof] = useState(null)

  const isBusy = phase === 'running'

  const isGenerating =
    isBusy &&
    entries.length > 0 &&
    entries[entries.length - 1]?.step === 'generating'

  const handleGenerate = async (readme) => {
    setPhase('running')
    setEntries([])
    setDeck(null)
    setStampPhase(null)
    setChallenge(null)
    setProof(null)

    try {
      await generateDeckWithX402(
        readme,
        (event) => {
          console.log('X402 EVENT:', event)

          setEntries((prev) => [
            ...prev,
            event,
          ])

          if (event.step === 'payment_required') {
            setChallenge(event.challenge || null)
            setStampPhase('payment_required')
          }

          if (event.step === 'authorizing') {
            setStampPhase('authorizing')
          }

          if (event.step === 'paid') {
            setProof(event.proof || null)
            setStampPhase('paid')
          }

          if (event.step === 'generating') {
            // Keep running state
            setPhase('running')
          }

          if (event.step === 'done') {
            setDeck(event.deck)
            setPhase('done')
          }

          if (event.step === 'error') {
            setPhase('idle')
          }
        }
      )
    } catch (error) {
      console.error('Generate deck failed:', error)

      setPhase('idle')

      setEntries((prev) => [
        ...prev,
        {
          step: 'error',
          label:
            error?.response?.data?.error ||
            error?.message ||
            'Failed to generate pitch deck',
        },
      ])
    }
  }

  return (
    <div className="app">
      <Header />

      <main className="layout">

        {/* LEFT COLUMN */}
        <div className="layout__col">

          <InputPanel
            onGenerate={handleGenerate}
            disabled={isBusy}
            status={phase}
          />

          <LedgerReceipt
            entries={entries}
          />

        </div>

        {/* RIGHT COLUMN */}
        <div className="layout__col">

          <DeckPreview
            deck={deck}
            generating={isGenerating}
          />

          <PaymentStamp
            phase={stampPhase}
            challenge={challenge}
            proof={proof}
          />

        </div>

      </main>

      <footer className="site-foot mono">
        Problem Statement 1 · BlockHack Hackathon —
        every /generate-deck call is gated behind
        an x402 endpoint on Algorand.
      </footer>

    </div>
  )
}