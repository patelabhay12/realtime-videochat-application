import React, { useEffect, useCallback, useRef, useState } from "react";

import "./room.css";
import { useSocket } from "../context/SocketProvider";
import { useParams } from "react-router-dom";
import peer from "../service/peer";

export default function Room() {
  const socket = useSocket();
  const { roomId } = useParams();

  const email = localStorage.getItem("email");

  const localVideo = useRef(null);
  const remoteVideo = useRef(null);

  const [remoteSocketId, setRemoteSocketId] = useState(null);

  const [myStream, setMyStream] = useState(null);

  const [callStatus, setCallStatus] = useState("waiting");

  /* ---------- MEDIA ---------- */

  const getMedia = useCallback(async () => {
    try {
      if (myStream) return myStream;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      setMyStream(stream);

      if (localVideo.current) {
        localVideo.current.srcObject = stream;
      }

      stream.getTracks().forEach((track) => {
        peer.addTrack(track, stream);
      });

      return stream;
    } catch (err) {
      console.error(err);
      alert("Camera/mic unavailable");
    }
  }, [myStream]);

  /* ---------- CALL ---------- */

  const callPeer = useCallback(
    async (targetId) => {
      if (!targetId) return;

      setCallStatus("connecting");

      await getMedia();

      const offer = await peer.getOffer();

      if (!offer) return;

      socket.emit("offer", {
        to: targetId,
        offer,
      });
    },
    [socket, getMedia],
  );

  /* ---------- USER JOINED ---------- */
  /* ONLY EXISTING USER CREATES OFFER */

  const onUserJoined = useCallback(
    ({ id, initiateOffer }) => {
      console.log("user joined", id);

      setRemoteSocketId(id);

      if (initiateOffer) {
        callPeer(id);
      }
    },
    [callPeer],
  );

  /* ---------- ROOM JOINED ---------- */
  /* DO NOT CREATE OFFER HERE */

  const onRoomJoined = useCallback(({ users }) => {
    console.log("room joined", users);

    if (users.length) {
      setRemoteSocketId(users[0].id);

      // wait for existing peer
    }
  }, []);

  /* ---------- OFFER ---------- */

  const onOffer = useCallback(
    async ({ from, offer }) => {
      console.log("incoming offer");

      setRemoteSocketId(from);

      setCallStatus("connecting");

      await getMedia();

      const answer = await peer.getAnswer(offer);

      socket.emit("answer", {
        to: from,
        answer,
      });
    },
    [socket, getMedia],
  );

  /* ---------- ANSWER ---------- */

  const onAnswer = useCallback(async ({ answer }) => {
    console.log("call accepted");

    /* FIXED METHOD */
    await peer.setRemoteAnswer(answer);

    setCallStatus("connected");
  }, []);

  /* ---------- ICE ---------- */

  const onIce = useCallback(async ({ candidate }) => {
    if (candidate) {
      await peer.addIceCandidate(candidate);
    }
  }, []);

  /* ---------- REMOTE TRACK ---------- */

  useEffect(() => {
    peer.peer.ontrack = (event) => {
      console.log("remote track received");

      const stream = event.streams[0];

      if (remoteVideo.current) {
        remoteVideo.current.srcObject = stream;
      }

      setCallStatus("connected");
    };

    return () => {
      peer.peer.ontrack = null;
    };
  }, []);

  /* ---------- SEND ICE ---------- */

  useEffect(() => {
    peer.peer.onicecandidate = (event) => {
      if (event.candidate && remoteSocketId) {
        socket.emit("ice-candidate", {
          to: remoteSocketId,
          candidate: event.candidate,
        });
      }
    };

    return () => {
      peer.peer.onicecandidate = null;
    };
  }, [socket, remoteSocketId]);

  /* ---------- END CALL ---------- */

  const endCall = useCallback(() => {
    socket.emit("end-call", {
      to: remoteSocketId,
      roomId,
    });

    if (myStream) {
      myStream.getTracks().forEach((t) => t.stop());
    }

    peer.close();

    setMyStream(null);

    setRemoteSocketId(null);

    setCallStatus("ended");
  }, [socket, roomId, remoteSocketId, myStream]);

  const onCallEnded = useCallback(() => {
    endCall();
  }, [endCall]);

  const onUserLeft = useCallback(() => {
    endCall();
  }, [endCall]);

  /* ---------- SOCKET ---------- */

  useEffect(() => {
    socket.emit("join-room", {
      email,
      roomId,
    });

    socket.on("user-joined", onUserJoined);

    socket.on("room-joined", onRoomJoined);

    socket.on("offer", onOffer);

    socket.on("answer", onAnswer);

    socket.on("ice-candidate", onIce);

    socket.on("call-ended", onCallEnded);

    socket.on("user-left", onUserLeft);

    return () => {
      socket.off("user-joined", onUserJoined);

      socket.off("room-joined", onRoomJoined);

      socket.off("offer", onOffer);

      socket.off("answer", onAnswer);

      socket.off("ice-candidate", onIce);

      socket.off("call-ended", onCallEnded);

      socket.off("user-left", onUserLeft);
    };
  }, [
    socket,
    email,
    roomId,
    onUserJoined,
    onRoomJoined,
    onOffer,
    onAnswer,
    onIce,
    onCallEnded,
    onUserLeft,
  ]);

  return (
    <div className="meeting-shell">
      <header className="meeting-header">
        <div className="meeting-left">
          <h2>Meeting</h2>
          <span className="meeting-code">{roomId}</span>
        </div>

        <div className={`status-pill ${callStatus}`}>
          {callStatus === "waiting" && "Waiting..."}

          {callStatus === "connecting" && "Connecting..."}

          {callStatus === "connected" && "Live"}
        </div>

        <button
          className="invite-btn"
          onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            alert("Invite copied");
          }}
        >
          Copy Invite
        </button>
      </header>

      <main className="stage">
        <div className="remote-stage">
          <video
            ref={remoteVideo}
            autoPlay
            playsInline
            className="remote-video"
          />

          {callStatus === "waiting" && (
            <div className="empty-state">
              <h2>Waiting for participant</h2>
            </div>
          )}
        </div>

        <div className="self-preview">
          <video
            ref={localVideo}
            autoPlay
            playsInline
            muted
            className="local-video"
          />
        </div>
      </main>

      <footer className="controls-bar">
        <button className="control-btn">
          🎤
          <span>Mute</span>
        </button>

        <button className="control-btn">
          📷
          <span>Camera</span>
        </button>

        <button className="control-btn">
          🖥
          <span>Share</span>
        </button>

        <button onClick={endCall} className="leave-call">
          Leave
        </button>
      </footer>
    </div>
  );
}
