const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const { v4: uuidv4 } = require("uuid");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());


const rooms = new Map();

const emailToSocketIdMap = new Map();
const socketIdToEmailMap = new Map();

/* -------------------- Helpers -------------------- */

function removeUserFromRooms(email) {
  for (const [roomId, room] of rooms.entries()) {
    if (room.users.has(email)) {
      room.users.delete(email);
      room.sockets.delete(email);

      if (room.creator === email && room.users.size > 0) {
        room.creator = [...room.users][0];
      }

      if (room.users.size === 0) {
        rooms.delete(roomId);
        console.log(`Deleted empty room ${roomId}`);
      } else {
        io.to(roomId).emit("user-left", { email });
      }
    }
  }
}

/* -------------------- Routes -------------------- */

app.get("/", (req, res) => {
  res.json({
    status: "running",
    message: "WebRTC Signaling Server"
  });
});


app.post("/create-room", (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        error: "Email is required"
      });
    }

    const roomId = uuidv4();

    rooms.set(roomId, {
      creator: email,
      users: new Set([email]),
      sockets: new Map()
    });

    res.json({
      success: true,
      roomId
    });

  } catch (err) {
    res.status(500).json({
      error: "Failed creating room"
    });
  }
});


app.post("/join-room", (req, res) => {
  try {
    const { roomId, email } = req.body;

    if (!roomId || !email) {
      return res.status(400).json({
        error: "Room ID and email required"
      });
    }

    const room = rooms.get(roomId);

    if (!room) {
      return res.status(404).json({
        error: "Room not found"
      });
    }

    if (room.users.has(email)) {
      return res.json({
        success: true,
        message: "Already in room"
      });
    }

    if (room.users.size >= 2) {
      return res.status(400).json({
        error: "Room full"
      });
    }

    room.users.add(email);

    res.json({
      success: true,
      message: "Joined successfully"
    });

  } catch (err) {
    res.status(500).json({
      error: "Failed joining room"
    });
  }
});


/* -------------------- Socket Events -------------------- */

io.on("connection", (socket) => {

  console.log("Socket connected:", socket.id);


  socket.on("join-room", ({ email, roomId }) => {

    if (!email || !roomId) {
      socket.emit("room-error", {
        message: "Missing email or roomId"
      });
      return;
    }

    const room = rooms.get(roomId);

    if (!room || !room.users.has(email)) {
      socket.emit("room-error", {
        message: "Invalid room or unauthorized user"
      });
      return;
    }

    emailToSocketIdMap.set(email, socket.id);
    socketIdToEmailMap.set(socket.id, email);
    room.sockets.set(email, socket.id);

    socket.join(roomId);

    const existingUsers = [...room.users]
      .filter(
        user =>
          user !== email &&
          room.sockets.has(user)
      )
      .map(user => ({
        email: user,
        id: room.sockets.get(user)
      }));


    socket.emit("room-joined", {
      roomId,
      users: existingUsers
    });


    // Notify existing users.
    // Existing peer should initiate offer.
    socket.to(roomId).emit("user-joined", {
      email,
      id: socket.id,
      initiateOffer: true
    });

    console.log(`${email} joined room ${roomId}`);
  });



  /* ---------- WebRTC Signaling ---------- */

  socket.on("offer", ({ to, offer }) => {
    if (!to || !offer) return;

    io.to(to).emit("offer", {
      from: socket.id,
      offer
    });
  });


  socket.on("answer", ({ to, answer }) => {
    if (!to || !answer) return;

    io.to(to).emit("answer", {
      from: socket.id,
      answer
    });
  });


  socket.on("ice-candidate", ({ to, candidate }) => {
    if (!to || !candidate) return;

    io.to(to).emit("ice-candidate", {
      from: socket.id,
      candidate
    });
  });



  socket.on("end-call", ({ to, roomId }) => {

    if (to) {
      io.to(to).emit("call-ended", {
        from: socket.id
      });
      return;
    }

    if (roomId) {
      socket.to(roomId).emit("call-ended", {
        from: socket.id
      });
    }
  });



  socket.on("disconnect", () => {

    console.log("Socket disconnected:", socket.id);

    const email = socketIdToEmailMap.get(socket.id);

    if (email) {
      emailToSocketIdMap.delete(email);
      socketIdToEmailMap.delete(socket.id);

      removeUserFromRooms(email);
    }
  });

});



server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});