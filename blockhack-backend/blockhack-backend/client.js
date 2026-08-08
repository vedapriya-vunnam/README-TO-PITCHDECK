require("dotenv").config();

const axios = require("axios");
const algosdk = require("algosdk");

const {
  wrapAxiosWithPayment,
  x402Client,
} = require("@x402-avm/axios");

const {
  registerExactAvmScheme,
} = require("@x402-avm/avm/exact/client");

const {
  toClientAvmSigner,
} = require("@x402-avm/avm");

// --------------------------------------------------
// 1. Read wallet from .env
// --------------------------------------------------

if (!process.env.WALLET_MNEMONIC) {
  throw new Error("WALLET_MNEMONIC is missing from .env");
}

const { sk, addr } =
  algosdk.mnemonicToSecretKey(process.env.WALLET_MNEMONIC);

console.log("Payer wallet:");
console.log(addr);

// --------------------------------------------------
// 2. Create x402 signer
// --------------------------------------------------

const base64PrivateKey = Buffer.from(sk).toString("base64");

const signer = toClientAvmSigner(base64PrivateKey);

// --------------------------------------------------
// 3. Create x402 client
// --------------------------------------------------

const client = new x402Client();

registerExactAvmScheme(client, {
  signer,

  algodConfig: {
    algodUrl: "https://testnet-api.algonode.cloud",
  },
});

// --------------------------------------------------
// 4. Backend API
// --------------------------------------------------

const api = wrapAxiosWithPayment(
  axios.create({
    baseURL: "http://localhost:3000",
    headers: {
      "Content-Type": "application/json",
    },
  }),
  client
);

// --------------------------------------------------
// 5. Test paid request
// --------------------------------------------------

async function testPaidRequest() {
  console.log("");
  console.log("==================================");
  console.log("Testing x402 paid request");
  console.log("==================================");

  try {
    const response = await api.post("/generate-deck", {
      readmeText: `
# Riverline

Riverline helps small clinics predict patient no-shows.

## Problem

Clinics lose revenue because patients miss appointments.

## Objective

Predict no-show risk and help clinics reduce missed appointments.

## Features

- Patient risk scoring
- SMS reminders
- No-show analytics
- Calendar integration

## Tech Stack

Python
FastAPI
PostgreSQL
React
Machine Learning
      `,
    });

    console.log("");
    console.log("==================================");
    console.log("SUCCESS");
    console.log("==================================");

    console.log(
      JSON.stringify(response.data, null, 2)
    );

  } catch (error) {
    console.log("");
    console.log("==================================");
    console.log("PAYMENT REQUEST FAILED");
    console.log("==================================");

    console.log("Message:");
    console.log(error.message);

    if (error.response) {
      console.log("");
      console.log("HTTP STATUS:");
      console.log(error.response.status);

      console.log("");
      console.log("RESPONSE HEADERS:");
      console.log(error.response.headers);

      console.log("");
      console.log("RESPONSE DATA:");
      console.log(error.response.data);
    }

    console.log("");
    console.log("FULL ERROR:");
    console.log(error.stack);
  }
}

testPaidRequest();