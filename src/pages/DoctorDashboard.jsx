// src/pages/DoctorDashboard.jsx
import React, { useEffect, useRef, useState } from "react";

export default function DoctorDashboard() {
  const [roomId, setRoomId] = useState("room1");
  const [wsState, setWsState] = useState("connecting");
  const [localStarted, setLocalStarted] = useState(false);
  const [remoteStarted, setRemoteStarted] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  const wsRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);

  const WS_URL = (window.location.hostname === "localhost")
    ? "ws://localhost:8080"
    : `wss://${window.location.hostname}:8080`;

  useEffect(() => {
    let ws;
    try {
      ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket open");
        setWsState("open");
        try {
          ws.send(JSON.stringify({ type: "join", room: roomId }));
        } catch (e) { console.warn("send join failed", e); }
      };

      ws.onmessage = async (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch (e) { console.warn("Invalid JSON", e); return; }
        const { type, payload } = msg;
        console.log("WS message:", type, payload);

        if (type === "offer") {
          await ensureLocalStream();
          await createPeerConnection();
          try {
            await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload));
            const answer = await pcRef.current.createAnswer();
            await pcRef.current.setLocalDescription(answer);
            if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
              wsRef.current.send(JSON.stringify({ type: "answer", room: roomId, payload: answer }));
              console.log("Sent answer");
            }
          } catch (e) { console.error("Handling offer failed", e); }
        }

        if (type === "answer") {
          if (!pcRef.current) return;
          try { await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload)); }
          catch (e) { console.error("setRemoteDescription(answer) failed", e); }
        }

        if (type === "candidate") {
          if (!pcRef.current) return;
          try { await pcRef.current.addIceCandidate(new RTCIceCandidate(payload)); }
          catch (e) { console.warn("addIceCandidate failed", e); }
        }
      };

      ws.onclose = () => { console.log("WebSocket closed"); setWsState("closed"); };
      ws.onerror = (e) => { console.error("WebSocket error", e); setWsState("error"); };

    } catch (e) {
      console.error("Failed to create WebSocket:", e);
      setWsState("error");
    }

    return () => {
      try {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) wsRef.current.close();
      } catch (e) { console.warn("ws close error", e); }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  async function ensureLocalStream() {
    if (localStreamRef.current) return localStreamRef.current;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const msg = "getUserMedia is not supported in this browser.";
      console.error(msg);
      alert(msg);
      throw new Error(msg);
    }

    if (window.isSecureContext === false && window.location.hostname !== "localhost") {
      const msg = "getUserMedia requires a secure context (HTTPS) unless you're on localhost.";
      console.error(msg);
      alert(msg);
      throw new Error(msg);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = stream;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        // Some browsers require explicit play() call after attaching stream
        try {
          await localVideoRef.current.play();
        } catch (e) {
          console.warn("local video play() failed:", e);
        }
      }

      setLocalStarted(true);
      console.log("Local stream started");
      return stream;
    } catch (e) {
      console.error("getUserMedia failed", e);
      const errMsg = e && e.name ? `${e.name}: ${e.message}` : String(e);
      alert("Could not access camera/microphone: " + errMsg);
      throw e;
    }
  }

  async function createPeerConnection() {
    if (pcRef.current) return pcRef.current;

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
    });

    pc.onicecandidate = (e) => {
      if (!e.candidate) return;
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(JSON.stringify({ type: "candidate", room: roomId, payload: e.candidate }));
        } catch (err) { console.warn("Failed to send candidate", err); }
      }
    };

    pc.ontrack = (e) => {
      console.log("ontrack", e.streams);
      const [stream] = e.streams;
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
        remoteVideoRef.current.play().catch(err => console.warn("remote play failed", err));
      }
      setRemoteStarted(true);
    };

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => pc.addTrack(t, localStreamRef.current));
    }

    pcRef.current = pc;
    return pc;
  }

  async function startCall() {
    try {
      await ensureLocalStream();
    } catch (e) {
      return;
    }

    await createPeerConnection();
    const pc = pcRef.current;

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "offer", room: roomId, payload: offer }));
        console.log("Offer sent via signalling");
      } else {
        console.warn("WebSocket not open; offer not sent. WS state:", wsRef.current && wsRef.current.readyState);
        alert("Signalling server not connected — offer not sent. But camera is on for debugging.");
      }
    } catch (e) {
      console.error("Failed to create/send offer", e);
      alert("Failed to create offer: " + (e && e.message ? e.message : e));
    }
  }

  async function debugTurnCameraOn() {
    try {
      await ensureLocalStream();
      alert("Camera should be on now (debug). If not, check console and permissions.");
    } catch (e) {}
  }

  async function stopCall() {
    try {
      if (pcRef.current) { pcRef.current.close(); pcRef.current = null; }
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(t => t.stop());
        localStreamRef.current = null;
        if (localVideoRef.current) localVideoRef.current.srcObject = null;
      }
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
      setLocalStarted(false);
      setRemoteStarted(false);
    } catch (e) {
      console.warn("stopCall error", e);
    }
  }

  function wsStateText() {
    if (!wsRef.current) return wsState;
    const st = wsRef.current.readyState;
    return st === 0 ? "connecting" : st === 1 ? "open" : st === 2 ? "closing" : "closed";
  }

  return (
    <div style={{ padding: 16, fontFamily: "Arial, sans-serif" }}>
      <h2>Doctor Dashboard — Call Demo (improved)</h2>

      <div style={{ marginBottom: 8 }}>
        <label>Room ID: </label>
        <input value={roomId} onChange={(e) => setRoomId(e.target.value)} />
        <small style={{ marginLeft: 8 }}>Signalling: {wsStateText()}</small>
      </div>

      <div style={{ display: "flex", gap: 12 }}>
        <div>
          <h4>Local</h4>
          <video ref={localVideoRef} autoPlay playsInline muted style={{ width: 320, height: 240, background: "#000" }} />
          <div style={{ marginTop: 8 }}>
            <button onClick={debugTurnCameraOn}>Turn Camera On (debug)</button>
            <button onClick={startCall} style={{ marginLeft: 8 }}>Start Call (with signalling)</button>
            <button onClick={stopCall} style={{ marginLeft: 8 }} disabled={!localStarted && !remoteStarted}>Stop</button>
          </div>
        </div>

        <div>
          <h4>Remote</h4>
          <video ref={remoteVideoRef} autoPlay playsInline style={{ width: 320, height: 240, background: "#000" }} />
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <strong>Troubleshooting</strong>
        <ol>
          <li>Open console (F12). If getUserMedia failed you will see the error name (e.g. NotAllowedError).</li>
          <li>Allow camera permission in the site lock (🔒) or browser settings.</li>
          <li>If not localhost, ensure HTTPS. On localhost it's okay to use HTTP.</li>
         <li>
  Try <code>
    {"navigator.mediaDevices.getUserMedia({ video: true }).then(s => { document.querySelector('video').srcObject = s }).catch(console.error)"}
  </code>
</li>

        </ol>
      </div>
    </div>
  );
}
