// src/pages/CameraTest.jsx
import React, { useRef } from "react";

export default function CameraTest() {
  const videoRef = useRef(null);
  const localStreamRef = useRef(null);

  async function turnOnCamera() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert("getUserMedia not supported in this browser.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      localStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // play() is sometimes needed to satisfy autoplay policies
        await videoRef.current.play().catch((e) => console.warn("play() failed:", e));
      }
      alert("Camera stream attached. Check the video element.");
    } catch (e) {
      console.error("Camera test error:", e);
      alert("Failed to start camera: " + (e && e.message ? e.message : e));
    }
  }

  function stopCamera() {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(t => t.stop());
      localStreamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  }

  return (
    <div style={{ padding: 16 }}>
      <h3>Camera test</h3>
      <video ref={videoRef} autoPlay playsInline muted style={{ width: 480, height: 360, background: "#000" }} />
      <div style={{ marginTop: 8 }}>
        <button onClick={turnOnCamera}>Turn Camera On</button>
        <button onClick={stopCamera} style={{ marginLeft: 8 }}>Stop</button>
      </div>
    </div>
  );
}
