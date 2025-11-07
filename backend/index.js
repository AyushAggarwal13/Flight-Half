// server.js or index.js

const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Flight search endpoint
app.post("/api/flight-search", async (req, res) => {
  const {
    departureCity,
    destinationCity,
    departureDate,
    returnDate,
    passengers,
    travelClass
  } = req.body;

  // Validate required fields
  if (
    !departureCity ||
    !destinationCity ||
    !departureDate ||
    !passengers ||
    !travelClass
  ) {
    return res.status(400).json({ error: "Missing required flight search fields." });
  }

  try {
    // Get OAuth2 token from Amadeus
    const tokenResponse = await axios.post(
      "https://test.api.amadeus.com/v1/security/oauth2/token",
      new URLSearchParams({
        grant_type: "client_credentials",
        client_id: process.env.AMADEUS_API_KEY,
        client_secret: process.env.AMADEUS_API_SECRET,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        }
      }
    );

    const token = tokenResponse.data.access_token;

    // Request flight offers
    const flightResponse = await axios.get(
      "https://test.api.amadeus.com/v2/shopping/flight-offers",
      {
        headers: {
          Authorization: `Bearer ${token}`
        },
        params: {
          originLocationCode: departureCity,
          destinationLocationCode: destinationCity,
          departureDate,
          returnDate,
          adults: passengers,
          travelClass,
          currencyCode: "USD", // optional
          max: 10               // optional: limit results
        }
      }
    );

    res.json(flightResponse.data);
  } catch (error) {
    console.error("Error fetching flight data:", error.response?.data || error.message);

    const statusCode = error.response?.status || 500;
    res.status(statusCode).json({
      error: "Failed to fetch flight data",
      details: error.response?.data || error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
