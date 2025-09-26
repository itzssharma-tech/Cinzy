const express = require("express");
const fs = require("fs");
const path = require("path");
const axios = require("axios");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 4000;
const TMDB_KEY = process.env.TMDB_API_KEY;
const VIDLINK_FILE = path.join(__dirname, "vidlink.json");

// --- Function to fetch TMDB trending/popular IDs ---
async function refreshVidlinkMap() {
  try {
    console.log("Refreshing Vidlink mapping from TMDB...");

    const endpoints = [
      `https://api.themoviedb.org/3/trending/movie/day?api_key=${TMDB_KEY}`,
      `https://api.themoviedb.org/3/trending/tv/day?api_key=${TMDB_KEY}`,
      `https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_KEY}`,
      `https://api.themoviedb.org/3/tv/popular?api_key=${TMDB_KEY}`
    ];

    let ids = new Set();
    for (const url of endpoints) {
      const res = await axios.get(url);
      (res.data.results || []).forEach(it => ids.add(it.id));
    }

    const vidMap = {};
    ids.forEach(id => {
      vidMap[id] = `https://vidlink.com/embed/${id}`;
    });

    fs.writeFileSync(VIDLINK_FILE, JSON.stringify(vidMap, null, 2));
    console.log(`✅ Updated vidlink.json with ${ids.size} items`);
  } catch (err) {
    console.error("❌ Failed to refresh Vidlink map:", err.message);
  }
}

// --- Serve Vidlink map dynamically ---
app.get("/api/vidlink/:id", (req, res) => {
  try {
    const vidMap = JSON.parse(fs.readFileSync(VIDLINK_FILE));
    res.json({ embed_url: vidMap[req.params.id] || null });
  } catch {
    res.json({ embed_url: null });
  }
});

// --- Simple trending passthrough ---
app.get("/api/trending", async (req, res) => {
  try {
    const url = `https://api.themoviedb.org/3/trending/all/day?api_key=${TMDB_KEY}`;
    const response = await axios.get(url);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch trending" });
  }
});

// --- Trigger initial refresh + set daily refresh ---
refreshVidlinkMap();
setInterval(refreshVidlinkMap, 24 * 60 * 60 * 1000); // every 24h

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
