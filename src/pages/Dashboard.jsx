// src/pages/Dashboard.jsx
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../ui/Navbar.jsx";
import FeatureCard from "../ui/FeatureCard.jsx";
import MapStub from "../ui/MapStub.jsx";
import VideoCallStub from "../ui/VideoCallStub.jsx";
import AIHelp from "../ui/AIHelp.jsx";
import { Stethoscope, Bot, MapPinned } from "lucide-react";

export default function Dashboard({ emergencyMode = false }) {
  const [assigned, setAssigned] = useState(false);
  const { state } = useLocation();
  const userLocation = state?.location || "Location not available";
  const navigate = useNavigate();

  function handleAssign() {
    // mark as assigned locally (for UI feedback) and navigate to availability page
    setAssigned(true);

    // navigate and pass user's current location (can be coords in real app)
    navigate("/ambulance-availability", {
      state: {
        location: userLocation,
        // you can pass more contextual data here if available (lat/lng etc.)
      },
    });
  }

  return (
    <div className="min-h-screen bg-mesh">
      <Navbar emergencyMode={emergencyMode} />

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-10">
        <section className="bg-white/80 backdrop-blur rounded-3xl p-6 md:p-8 shadow-glow ring-1 ring-white mb-8">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-extrabold bg-clip-text text-transparent bg-rainbow">
                {emergencyMode
                  ? "🚨 Emergency Mode Active"
                  : "Welcome to SwiftCare Dashboard"}
              </h1>

              <p className="text-slate-600">
                {emergencyMode ? (
                  <>
                    Book the <b>nearest ambulance</b> and connect instantly to an
                    <b> emergency doctor</b>. AI and reports are disabled for faster response.
                  </>
                ) : (
                  <>
                    One tap to assign the <b>nearest ambulance</b>. Meanwhile,
                    connect to a <b>doctor</b>, follow <b>AI first-aid</b>, and
                    stream <b>vitals</b> securely to the hospital.
                  </>
                )}
              </p>

              {emergencyMode && (
                <p className="text-sm text-emerald-700 font-medium">
                  📍 Current Location: {userLocation}
                </p>
              )}

              <button
                onClick={handleAssign}
                className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 font-semibold text-white bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 hover:opacity-90 transition shadow-lg"
              >
                <MapPinned className="w-5 h-5" />
                Assign Nearest Ambulance
              </button>
            </div>

            <MapStub assigned={assigned} />
          </div>
        </section>

        {!emergencyMode && (
          <section className="grid md:grid-cols-4 gap-6 mb-8">
            <FeatureCard
              title="Doctor Video"
              desc="Connect instantly to on-duty emergency doctor."
              icon={<Stethoscope className="w-5 h-5" />}
              pill="WebRTC"
              gradient="from-rose-400 via-fuchsia-400 to-indigo-400"
            />
            <FeatureCard
              title="AI First-Aid"
              desc="Step-by-step help if video fails or network is low."
              icon={<Bot className="w-5 h-5" />}
              pill="Offline-ready"
              gradient="from-amber-400 via-orange-400 to-pink-400"
            />
          </section>
        )}

        <section className="grid xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 space-y-8">
            <VideoCallStub />
            {!emergencyMode && <AIHelp />}
          </div>
        </section>

        <footer className="text-center text-xs text-slate-500 mt-10 mb-4">
          {emergencyMode
            ? "🚨 Emergency Mode: Only essential services (ambulance + doctor) enabled."
            : "Demo UI — replace stubs with real APIs (maps, WebRTC, AI, wearables)."}
        </footer>
      </div>
    </div>
  );
}
