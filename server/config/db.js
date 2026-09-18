const mongoose = require("mongoose");

// Database portability: defaults directly to the standard local daemon.
// No secret keys, no non-standard ports.
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/notes_db";

const connectDB = () => {
  return mongoose
    .connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
      console.log(`[db] MongoDB connected -> ${MONGO_URI}`);
    })
    .catch((err) => {
      // Resilient error handling: surface clear logs in the terminal.
      console.error("[db] MongoDB connection error:", err.message);
      console.error(
        "[db] Is the mongod daemon running? Try: sudo systemctl start mongod"
      );
      process.exit(1);
    });
};

module.exports = connectDB;
module.exports.MONGO_URI = MONGO_URI;
