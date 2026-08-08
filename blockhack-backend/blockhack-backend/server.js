require("dotenv").config();

const express = require("express");
const cors = require("cors");
const Groq = require("groq-sdk");

const {
  paymentMiddleware,
  x402ResourceServer,
} = require("@x402-avm/express");

const {
  HTTPFacilitatorClient,
} = require("@x402-avm/core/server");

const {
  ALGORAND_TESTNET_CAIP2,
  USDC_TESTNET_ASA_ID,
} = require("@x402-avm/avm");

const {
  ExactAvmScheme,
} = require("@x402-avm/avm/exact/server");

const app = express();


// ============================================
// CORS
// ============================================

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN,
    credentials: true,

    exposedHeaders: [
      "PAYMENT-REQUIRED",
      "PAYMENT-SIGNATURE",
      "PAYMENT-RESPONSE",

      // legacy x402 headers
      "X-PAYMENT",
      "X-PAYMENT-RESPONSE",

      "WWW-Authenticate",
    ],
  })
);

app.use(express.json());


// ============================================
// GROQ
// ============================================

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});


// ============================================
// FACILITATOR
// ============================================

console.log("Loading payment middleware...");

const facilitatorClient =
  new HTTPFacilitatorClient({
    url: "https://facilitator.goplausible.xyz",
  });


// ============================================
// X402 RESOURCE SERVER
// ============================================

const paymentServer =
  new x402ResourceServer(
    facilitatorClient
  );

paymentServer.register(
  ALGORAND_TESTNET_CAIP2,
  new ExactAvmScheme()
);


// ============================================
// PAYMENT ROUTES
// ============================================

const routes = {

  "POST /generate-deck": {

    accepts: [
      {
        scheme: "exact",

        price: "$0.01",

        network:
          ALGORAND_TESTNET_CAIP2,

        payTo:
          process.env.PAY_TO_ADDRESS,

        extra: {
          asset:
            USDC_TESTNET_ASA_ID,
        },
      },
    ],

    description:
      "Generate AI Pitch Deck",

    mimeType:
      "application/json",
  },
};


app.use(
  paymentMiddleware(
    routes,
    paymentServer
  )
);

console.log("Payment middleware loaded.");


// ============================================
// GENERATE DECK
// ============================================

app.post(
  "/generate-deck",
  async (req, res) => {

    console.log(
      ">>> /generate-deck route reached"
    );

    try {

      const { readmeText } =
        req.body;

      if (!readmeText) {

        return res.status(400).json({
          success: false,
          error:
            "readmeText is required",
        });

      }

      console.log(
        "README RECEIVED"
      );

      console.log(
        readmeText
      );


      const prompt = `
You are an expert startup pitch deck generator.

Return ONLY valid JSON.

{
  "title": "Project Title",
  "tagline": "One line summary",

  "slides": [

    {
      "kind": "title",
      "heading": "Project",
      "body": "..."
    },

    {
      "kind": "problem",
      "heading": "Problem",
      "bullets": []
    },

    {
      "kind": "solution",
      "heading": "Solution",
      "bullets": []
    },

    {
      "kind": "features",
      "heading": "Features",
      "bullets": []
    },

    {
      "kind": "stack",
      "heading": "Tech Stack",
      "bullets": []
    },

    {
      "kind": "ask",
      "heading": "Investment Ask",
      "body": "..."
    }

  ]
}

README:

${readmeText}
`;


      const completion =
        await groq.chat.completions.create({

          model:
            "llama-3.3-70b-versatile",

          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],

        });


      const raw =
        completion
          .choices[0]
          .message
          .content;


      console.log(
        "GROQ RESPONSE:"
      );

      console.log(raw);


      const cleaned =
        raw
          .replace(/```json/g, "")
          .replace(/```/g, "")
          .trim();


      let deck;

      try {

        deck =
          JSON.parse(cleaned);

      } catch (err) {

        console.error(
          "Invalid JSON from Groq:"
        );

        console.error(
          cleaned
        );

        return res.status(500).json({

          success: false,

          error:
            "Groq returned invalid JSON",

        });

      }


      return res.json({

        success: true,

        deck,

      });


    } catch (err) {

      console.error(
        "GENERATION ERROR:"
      );

      console.error(err);


      return res.status(500).json({

        success: false,

        error:
          err.message,

      });

    }

  }
);


// ============================================
// SERVER
// ============================================

app.listen(
  3000,
  () => {

    console.log(
      "=================================="
    );

    console.log(
      "Backend Running"
    );

    console.log(
      "http://localhost:3000"
    );

    console.log(
      "=================================="
    );

  }
);