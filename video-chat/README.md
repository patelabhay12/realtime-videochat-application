# Real-Time Video Chat Application

A 1-on-1 real-time video/audio calling application using WebRTC and Socket.IO.

## Features

- Create and join video chat rooms
- Real-time video and audio communication
- WebRTC peer-to-peer connection
- Socket.IO signaling
- Responsive UI

## Tech Stack

- **Frontend:** React, React Router, Socket.IO Client, React Player
- **Backend:** Node.js, Express, Socket.IO
- **WebRTC:** Peer-to-peer video/audio

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd RealTimeVideoChat_Application
   ```

2. **Install backend dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../video-chat
   npm install
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd server
   node index.js
   ```
   The server will run on http://localhost:8000

2. **Start the frontend**
   ```bash
   cd video-chat
   npm start
   ```
   The app will open at http://localhost:3000

### Usage

1. Open the app in two browser tabs/windows
2. In the first tab, enter your email and click "Create Room"
3. Copy the generated Room ID
4. In the second tab, enter your email and the Room ID, then click "Join Room"
5. Once both users are in the room, click "Start Call" to begin video chat
6. Click "End Call" to terminate the call

## API Endpoints

- `POST /create-room` - Create a new room
- `POST /join-room` - Join an existing room

## Socket Events

- `join-room` - Join a room
- `offer` - Send WebRTC offer
- `answer` - Send WebRTC answer
- `ice-candidate` - Send ICE candidates
- `end-call` - End the call

## Edge Cases Handled

- Invalid room joins
- Room full (max 2 users)
- User disconnect during call
- Call cleanup on disconnect

## Future Enhancements

- Screen sharing
- Chat messaging
- Call history
- TURN server integration
- Deployment

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
