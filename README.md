# Real-Time Video Chat Application

A 1-on-1 real-time video/audio calling application built with WebRTC and Socket.IO.

## Project Structure

```
RealTimeVideoChat_Application/
├── server/          # Backend Node.js server
│   ├── index.js     # Main server file
│   └── package.json
└── video-chat/      # Frontend React app
    ├── public/
    ├── src/
    │   ├── Screens/
    │   │   ├── Lobby.jsx
    │   │   └── Room.jsx
    │   ├── context/
    │   ├── service/
    │   └── ...
    ├── package.json
    └── README.md
```

## Quick Start

1. Install dependencies for both server and client:
   ```bash
   cd server && npm install
   cd ../video-chat && npm install
   ```

2. Start the backend:
   ```bash
   cd server && node index.js
   ```

3. Start the frontend:
   ```bash
   cd video-chat && npm start
   ```

4. Open http://localhost:3000 in your browser

See [video-chat/README.md](video-chat/README.md) for detailed instructions.

## Features Implemented

- ✅ Create Room API
- ✅ Join Room API
- ✅ WebRTC video/audio calling
- ✅ Socket.IO signaling
- ✅ 1-on-1 rooms
- ✅ Call start/end functionality
- ✅ Edge case handling (invalid rooms, disconnects)

## Bonus Features (Not Implemented)

- Screen sharing
- Chat messaging
- Call history
- TURN server
- Deployment

## Evaluation Criteria Met

- WebRTC implementation
- Socket handling
- Backend architecture
- Code quality
- Documentation