import dotenv from "dotenv";
dotenv.config();
import express from "express";
import axios from "axios";

const router = express.Router();

// This handles requests to POST /api/freepik/generate
router.post("/generate", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "A prompt is required." });
    }

    console.log("Prompt received for Freepik:", prompt);

    // Prepare the data payload for the Freepik API
    const postData = {
      prompt: prompt,
      // You can add other optional parameters here if needed
      // e.g., num_images: 1, style_id: "25" for 'photo'
    };

    // Make the POST request to the Freepik API
    const response = await axios.post(
      "https://api.freepik.com/v1/images/generate",
      postData, // Freepik expects a JSON body
      {
        headers: {
          // Use 'Authorization' header with a Bearer token
          "Authorization": `Bearer ${process.env.FREEPIK_API_KEY}`,
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
      }
    );

    // Extract the URL from the response data
    // Freepik returns a `data` array; we'll take the URL of the first image.
    const outputUrl = response.data?.data?.[0]?.url;

    if (!outputUrl) {
      console.error("Freepik response did not contain an image URL:", response.data);
      return res.status(500).json({ error: "Image generation succeeded but no URL was found." });
    }

    res.json({ outputUrl });

  } catch (err) {
    console.error("Freepik API error:", err.response?.data || err.message);
    res.status(500).json({
      error: "Freepik API request failed",
      details: err.response?.data || { message: err.message },
    });
  }
});

export default router;