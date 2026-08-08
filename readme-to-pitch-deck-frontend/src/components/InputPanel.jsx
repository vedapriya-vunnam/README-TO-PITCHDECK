import React, { useRef, useState } from 'react'

const SAMPLE = `# Riverline

Riverline helps small clinics forecast patient no-shows using historical
appointment data.

## Problem
Clinics lose 15-20% of revenue to missed appointments. Existing scheduling
tools do not account for individual patient risk.

## Objective
Predict no-show risk per booking and suggest overbooking or reminder
strategies automatically.

## Features
Risk score per appointment
SMS reminder sequencing tuned to risk
Weekly no-show trend dashboard
Works with existing calendar exports

## Tech Stack
Python, scikit-learn, FastAPI, Postgres, React
`

export default function InputPanel({ onGenerate, disabled, status }) {
  const [readme, setReadme] = useState('')
  const [fileName, setFileName] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef(null)

  const readFile = (file) => {
    if (!file) return
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = () => setReadme(String(reader.result || ''))
    reader.readAsText(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    readFile(e.dataTransfer.files?.[0])
  }

  const isBusy = disabled

  return (
    <section className="panel">
      <header className="panel__header">
        <span className="eyebrow mono">01 — source material</span>
        <h2>Feed it your README</h2>
        <p className="panel__sub">
          Paste your project documentation, or drop a <code>.md</code> / <code>.txt</code> file.
          The generator reads your headings to build the narrative.
        </p>
      </header>

      <div
        className={`dropzone ${dragOver ? 'dropzone--active' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <textarea
          className="dropzone__textarea mono"
          placeholder="# Project Name&#10;&#10;## Problem&#10;...&#10;&#10;## Objective&#10;..."
          value={readme}
          onChange={(e) => setReadme(e.target.value)}
          disabled={isBusy}
          spellCheck={false}
        />
        <div className="dropzone__foot">
          <button
            type="button"
            className="link-btn"
            onClick={() => fileRef.current?.click()}
            disabled={isBusy}
          >
            {fileName ? `↺ ${fileName}` : '↑ upload file'}
          </button>
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setReadme(SAMPLE)
              setFileName('')
            }}
            disabled={isBusy}
          >
            try a sample README
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".md,.txt,.markdown"
            hidden
            onChange={(e) => readFile(e.target.files?.[0])}
          />
        </div>
      </div>

      <button
        type="button"
        className="cta"
        disabled={!readme.trim() || isBusy}
        onClick={() => onGenerate(readme)}
      >
        {isBusy ? 'working…' : 'Generate pitch deck'}
        <span className="cta__price mono">402 · 0.25 ALGO</span>
      </button>
    </section>
  )
}
