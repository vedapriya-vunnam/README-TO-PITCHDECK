// import React from 'react'

// const STEP_META = {
//   submitted: { icon: '01', tone: 'neutral' },
//   payment_required: { icon: '02', tone: 'amber' },
//   authorizing: { icon: '03', tone: 'amber' },
//   paid: { icon: '04', tone: 'teal' },
//   generating: { icon: '05', tone: 'neutral' },
//   done: { icon: '06', tone: 'teal' },
// }

// export default function LedgerReceipt({ entries }) {
//   if (!entries.length) {
//     return (
//       <div className="receipt receipt--empty">
//         <p className="receipt__idle mono">
//           Ledger is quiet. Submit a README to open a session.
//         </p>
//       </div>
//     )
//   }

//   return (
//     <div className="receipt">
//       <div className="receipt__head">
//         <span className="mono">SESSION LEDGER</span>
//         <span className="mono receipt__head-sub">x402 · algorand testnet</span>
//       </div>
//       <ol className="receipt__list">
//         {entries.map((e, i) => (
//           <li key={i} className={`receipt__row receipt__row--${STEP_META[e.step]?.tone || 'neutral'}`}>
//             <span className="mono receipt__idx">{STEP_META[e.step]?.icon || '--'}</span>
//             <span className="receipt__label">{e.label}</span>
//           </li>
//         ))}
//       </ol>
//       <div className="receipt__tear" aria-hidden="true" />
//     </div>
//   )
// }
import React from 'react'

const STEP_META = {
  submitted: { icon: '01', tone: 'neutral' },
  payment_required: { icon: '02', tone: 'amber' },
  authorizing: { icon: '03', tone: 'amber' },
  paid: { icon: '04', tone: 'teal' },
  generating: { icon: '05', tone: 'neutral' },
  done: { icon: '06', tone: 'teal' },
  error: { icon: '!!', tone: 'amber' },
}

export default function LedgerReceipt({ entries }) {
  if (!entries.length) {
    return (
      <div className="receipt receipt--empty">
        <p className="receipt__idle mono">
          Ledger is quiet. Submit a README to open a session.
        </p>
      </div>
    )
  }

  return (
    <div className="receipt">
      <div className="receipt__head">
        <span className="mono">SESSION LEDGER</span>
        <span className="mono receipt__head-sub">x402 · algorand testnet</span>
      </div>
      <ol className="receipt__list">
        {entries.map((e, i) => (
          <li key={i} className={`receipt__row receipt__row--${STEP_META[e.step]?.tone || 'neutral'}`}>
            <span className="mono receipt__idx">{STEP_META[e.step]?.icon || '--'}</span>
            <span className="receipt__label">{e.label}</span>
          </li>
        ))}
      </ol>
      <div className="receipt__tear" aria-hidden="true" />
    </div>
  )
}