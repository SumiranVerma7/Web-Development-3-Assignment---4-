require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const EventEmitter = require("events");
const { connectDB } = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const noteRoutes = require("./routes/noteRoutes");
const adminRoutes = require("./routes/adminRoutes");
const jwt = require("jsonwebtoken");
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});
const events = new EventEmitter();
app.use(express.json());
app.get("/", (req, res) => {
  res.json({ message: "Secure Connect and Communication Platform is running" });
});
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/admin", adminRoutes);
events.on("userRegistered", (username) => {
  console.log("New user registered:", username);
});
events.on("chatMessage", (data) => {
  console.log(data.username + ": " + data.message);
});
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error("Authentication token required"));
  }
  try {
    socket.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    next(new Error("Invalid token"));
  }
});
io.on("connection", (socket) => {
  console.log("User connected:", socket.user.username);
  socket.join("general");
  socket.emit("message", "Connected to the general chat room");
  socket.on("chatMessage", (message) => {
    if (typeof message !== "string" || !message.trim()) {
      return;
    }
    const chatData = {
      username: socket.user.username,
      message: message.trim(),
      time: new Date()
    };
    events.emit("chatMessage", chatData);
    io.to("general").emit("message", chatData);
  });
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.user.username);
  });
});
async function startServer() {
  try {
    if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
      throw new Error("MONGODB_URI and JWT_SECRET must be set in .env");
    }
    await connectDB();
    const port = process.env.PORT || 5000;
    server.listen(port, () => {
      console.log("Server running on http://localhost:" + port);
    });
  } catch (error) {
    console.log("Server could not start:", error.message);
    process.exit(1);
  }
}
startServer();
module.exports = { app, server, io, events };