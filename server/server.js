const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const noteRoutes = require("./routes/noteRoutes");

const app = express();

// --- Middleware ---------------------------------------------------------
// cors() MUST be mounted before the route handlers, otherwise the browser
// blocks Axios requests coming from the Vite dev server (http://localhost:5173).
app.use(cors());
app.use(express.json());

// --- Health check -------------------------------------------------------
app.get("/", (_req, res) => {
  res.status(200).json({ status: "ok", service: "notes-app API" });
});

// --- Routes -------------------------------------------------------------
app.use("/api/notes", noteRoutes);

// --- Unknown route fallback --------------------------------------------
app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 5000;

// Only bind a port when executed directly (`npm start`), so the app object
// stays importable by the smoke-test harness.
if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`[server] Listening on http://localhost:${PORT}`);
    });
  });
}

module.exports = app;
