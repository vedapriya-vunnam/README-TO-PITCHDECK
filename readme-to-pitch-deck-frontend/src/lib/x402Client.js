import { Buffer } from 'buffer'

globalThis.Buffer = Buffer

import axios from 'axios'
import algosdk from 'algosdk'

import {
  wrapAxiosWithPayment,
  x402Client,
} from '@x402-avm/axios'

import {
  registerExactAvmScheme,
} from '@x402-avm/avm/exact/client'

import {
  toClientAvmSigner,
} from '@x402-avm/avm'


const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL ||
  'http://localhost:3000'

const WALLET_MNEMONIC =
  import.meta.env.VITE_WALLET_MNEMONIC


export const PRICE = {
  amount: '0.01',
  asset: 'USDC',
  network: 'Algorand Testnet',
}


function buildPaymentClient() {

  if (!WALLET_MNEMONIC) {
    throw new Error(
      'VITE_WALLET_MNEMONIC is missing from frontend .env.local'
    )
  }

  const account =
    algosdk.mnemonicToSecretKey(
      WALLET_MNEMONIC
    )

  console.log(
    'Frontend payer address:',
    account.addr.toString()
  )

  /*
   * x402 AVM signer needs the secret key
   * encoded as base64.
   */
  const base64PrivateKey =
    Buffer
      .from(account.sk)
      .toString('base64')

  const signer =
    toClientAvmSigner(
      base64PrivateKey
    )

  const paymentClient =
    new x402Client()

  registerExactAvmScheme(
    paymentClient,
    {
      signer,

      algodConfig: {
        algodUrl:
          'https://testnet-api.algonode.cloud',
      },
    }
  )

  return wrapAxiosWithPayment(
    axios.create({
      baseURL: BACKEND_URL,
    }),
    paymentClient
  )
}


export async function generateDeckWithX402(
  readme,
  onStep
) {

  onStep({
    step: 'submitted',
    label:
      'README submitted to generation API',
  })

  try {

    const api =
      buildPaymentClient()

    onStep({
      step: 'payment_required',
      label:
        'Server responded 402 Payment Required',
    })

    onStep({
      step: 'authorizing',
      label:
        'Signing Algorand testnet payment',
    })

    const response =
      await api.post(
        '/generate-deck',
        {
          readmeText: readme,
        }
      )

    console.log(
      'x402 response:',
      response.data
    )

    onStep({
      step: 'paid',
      label:
        'Payment confirmed by facilitator',
      proof:
        response.data?.payment || {},
    })

    onStep({
      step: 'generating',
      label:
        'Backend generating pitch deck',
    })

    const deck =
      response.data?.deck

    if (!deck) {
      throw new Error(
        'Backend returned no deck'
      )
    }

    onStep({
      step: 'done',
      label:
        'Pitch deck compiled',
      deck,
    })

    return deck

  } catch (err) {

    console.error(
      'x402 frontend error:',
      err
    )

    onStep({
      step: 'error',
      label:
        `Request failed: ${
          err.response?.data?.error ||
          err.message
        }`,
    })

    throw err
  }
}