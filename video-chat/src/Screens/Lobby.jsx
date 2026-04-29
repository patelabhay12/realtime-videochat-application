import React, { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./lobby.css";

const API = "http://localhost:8000";

export default function Lobby() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [joinEmail, setJoinEmail] = useState("");
  const [roomId, setRoomId] = useState("");

  const [loadingCreate, setLoadingCreate] =
    useState(false);

  const [loadingJoin, setLoadingJoin] =
    useState(false);

  const [error, setError] = useState("");



  useEffect(() => {
    const savedEmail =
      localStorage.getItem("email");

    const savedRoom =
      localStorage.getItem("roomId");

    if (savedEmail) {
      setEmail(savedEmail);
      setJoinEmail(savedEmail);
    }

    if (savedRoom) {
      setRoomId(savedRoom);
    }
  }, []);


  const validateEmail = (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);



  const createRoom =
    useCallback(async (e) => {
      e.preventDefault();

      setError("");

      if (!validateEmail(email)) {
        return setError(
          "Enter a valid email"
        );
      }

      try {
        setLoadingCreate(true);

        const res = await fetch(
          `${API}/create-room`,
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              email,
            }),
          }
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.error ||
              "Failed creating room"
          );
        }

        localStorage.setItem(
          "email",
          email
        );

        localStorage.setItem(
          "roomId",
          data.roomId
        );

        navigate(
          `/room/${data.roomId}`
        );

      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingCreate(false);
      }

    }, [email, navigate]);



  const joinRoom =
    useCallback(async (e) => {
      e.preventDefault();

      setError("");

      if (!validateEmail(joinEmail)) {
        return setError(
          "Enter valid email"
        );
      }

      if (!roomId.trim()) {
        return setError(
          "Room ID required"
        );
      }

      try {
        setLoadingJoin(true);

        const res = await fetch(
          `${API}/join-room`,
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              email: joinEmail,
              roomId,
            }),
          }
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.error ||
              "Join failed"
          );
        }

        localStorage.setItem(
          "email",
          joinEmail
        );

        localStorage.setItem(
          "roomId",
          roomId
        );

        navigate(`/room/${roomId}`);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingJoin(false);
      }

    }, [joinEmail, roomId, navigate]);



  const copyInviteLink = async () => {
    if (!roomId) return;

    const link =
      `${window.location.origin}/room/${roomId}`;

    await navigator.clipboard.writeText(
      link
    );

    alert("Invite link copied!");
  };



  const resumeMeeting = () => {
    const savedRoom =
      localStorage.getItem("roomId");

    if (savedRoom) {
      navigate(`/room/${savedRoom}`);
    }
  };



  return (
    <div className="meeting-lobby">

      <div className="hero">
        <h1>
          Secure Video Meetings
        </h1>

        <p>
          Start or join HD meetings
          instantly.
        </p>
      </div>


      <div className="card-grid">

        {/* CREATE */}
        <div className="card">
          <h2>
            New Meeting
          </h2>

          <form
            onSubmit={createRoom}
          >
            <input
              type="email"
              value={email}
              placeholder="Your email"
              onChange={(e)=>
                setEmail(
                  e.target.value
                )
              }
            />

            <button
              disabled={
                loadingCreate
              }
            >
              {
                loadingCreate
                ? "Creating..."
                : "Create Meeting"
              }
            </button>
          </form>
        </div>



        {/* JOIN */}
        <div className="card">
          <h2>
            Join Meeting
          </h2>

          <form onSubmit={joinRoom}>

            <input
              type="email"
              value={joinEmail}
              placeholder="Your email"
              onChange={(e)=>
                setJoinEmail(
                  e.target.value
                )
              }
            />

            <input
              type="text"
              value={roomId}
              placeholder="Meeting code"
              onChange={(e)=>
                setRoomId(
                  e.target.value
                )
              }
            />

            <button
              disabled={
                loadingJoin
              }
            >
              {
                loadingJoin
                ? "Joining..."
                : "Join Meeting"
              }
            </button>

          </form>

          {roomId && (
            <button
              className="secondary"
              onClick={
                copyInviteLink
              }
            >
              Copy Invite Link
            </button>
          )}
        </div>

      </div>


      {/* resume */}
      {localStorage.getItem(
        "roomId"
      ) && (
        <div className="resume-box">
          <button
            onClick={
              resumeMeeting
            }
          >
            Resume Previous Meeting
          </button>
        </div>
      )}


      {error && (
        <div className="error">
          {error}
        </div>
      )}

    </div>
  );
}