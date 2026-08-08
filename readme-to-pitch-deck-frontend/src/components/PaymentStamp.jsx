import React from 'react'

export default function PaymentStamp({ phase, challenge, proof }) {
  if (!phase) return null

  const isPaid = phase === 'paid'

  return (
    <div
      className={`stamp ${
        isPaid ? 'stamp--paid' : 'stamp--pending'
      }`}
    >
      <div className="stamp__code">
        HTTP 402
      </div>

      <div className="stamp__title">
        {isPaid
          ? 'x402 AUTHORIZED'
          : 'PAYMENT REQUIRED'}
      </div>

      {challenge && (
        <div className="stamp__amount">
          {challenge.amount} {challenge.asset}
        </div>
      )}

      <div className="stamp__detail">
        {phase === 'payment_required' && challenge && (
          <p className="mono">
            pay_to{' '}
            <span className="stamp__value">
              {challenge.payTo}
            </span>

            <br />

            memo{' '}
            <span className="stamp__value">
              {challenge.memo || 'x402 payment'}
            </span>
          </p>
        )}

        {phase === 'authorizing' && (
          <p className="mono stamp__pulse">
            awaiting algorand signature…
          </p>
        )}

        {phase === 'paid' && proof && (
          <p className="mono">
            tx{' '}
            <span className="stamp__value">
              {proof.txId || proof.transactionId || 'confirmed'}
            </span>

            <br />

            round{' '}
            <span className="stamp__value">
              {proof.confirmedRound || 'confirmed'}
            </span>
          </p>
        )}
      </div>
    </div>
  )
}