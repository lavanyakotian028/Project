// src/pages/AmbulanceAvailability.jsx
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../ui/Navbar.jsx";
import { MapPinned } from "lucide-react";

/**
 * Simple demo page showing nearby ambulances (mock data).
 * In production: fetch from backend using user's lat/lng and live availability.
 */
export default function AmbulanceAvailability() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const userLocation = state?.location || "Unknown location";

  // mock ambulances — replace with API response
  const initialAmbulances = [
    {
      id: "AMB-101",
      driver: "Ravi Kumar",
      distanceKm: 1.2,
      etaMin: 4,
      status: "available",
    },
    {
      id: "AMB-204",
      driver: "Sana Verma",
      distanceKm: 2.8,
      etaMin: 8,
      status: "available",
    },
    {
      id: "AMB-330",
      driver: "Arjun Singh",
      distanceKm: 4.1,
      etaMin: 12,
      status: "on-trip",
    },
  ];

  const [ambulances, setAmbulances] = useState(initialAmbulances);
  const [reservedId, setReservedId] = useState(null);

  function reserveAmbulance(id) {
    // simulate reserving: mark as "assigned"
    setAmbulances((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "assigned" } : a))
    );
    setReservedId(id);
  }

  return (
    <div className="min-h-screen bg-mesh">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <MapPinned className="w-6 h-6" /> Nearby Ambulances
            </h2>
            <div className="text-sm text-slate-600">
              Location: {userLocation}
            </div>
          </div>

          <div className="space-y-4">
            {ambulances.map((amb) => (
              <div
                key={amb.id}
                className="flex items-center justify-between p-4 rounded-xl border border-slate-100"
              >
                <div>
                  <div className="font-semibold">
                    {amb.id} — {amb.driver}
                  </div>
                  <div className="text-sm text-slate-500">
                    {amb.distanceKm} km • ETA {amb.etaMin} min •{" "}
                    <span
                      className={
                        amb.status === "available"
                          ? "text-emerald-600 font-medium"
                          : amb.status === "assigned"
                          ? "text-orange-600 font-medium"
                          : "text-red-600 font-medium"
                      }
                    >
                      {amb.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {amb.status === "available" ? (
                    <button
                      onClick={() => reserveAmbulance(amb.id)}
                      className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium"
                    >
                      Request
                    </button>
                  ) : amb.status === "assigned" ? (
                    <button
                      className="px-4 py-2 rounded-lg bg-orange-500 text-white"
                      disabled
                    >
                      Assigned
                    </button>
                  ) : (
                    <button
                      className="px-4 py-2 rounded-lg bg-gray-300"
                      disabled
                    >
                      Unavailable
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {reservedId && (
            <div className="mt-6 p-4 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-700">
              ✅ Ambulance <b>{reservedId}</b> has been requested. ETA will
              update from the dispatcher.
            </div>
          )}

          <div className="mt-6 flex gap-3">
            <button
              onClick={() => navigate(-1)}
              className="px-4 py-2 rounded-md border"
            >
              ← Back
            </button>
            <button
              onClick={() => {
                // In production you'd call backend to confirm
                alert("Simulated confirmation: dispatcher notified.");
              }}
              className="px-4 py-2 rounded-md bg-sky-600 text-white"
            >
              Confirm with Dispatcher
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
