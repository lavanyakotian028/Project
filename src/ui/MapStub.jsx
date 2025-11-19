import React from "react";

export default function MapStub({ assigned }) {
  return (
    <div className="h-64 md:h-72 w-full rounded-3xl overflow-hidden bg-gradient-to-br from-sky-50 to-indigo-50 border border-white/60 shadow-inner relative">
      {/* Subtle map grid */}
      <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(#cbd5e1_1px,transparent_1px),linear-gradient(90deg,#cbd5e1_1px,transparent_1px)] [background-size:25px_25px]"></div>

      {/* Patient pin */}
      <div className="absolute left-1/3 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
        <div className="w-5 h-5 bg-rose-500 rounded-full ring-4 ring-rose-200 animate-ping-slow mx-auto"></div>
        <p className="text-xs mt-2 text-slate-700 font-medium">Patient</p>
      </div>

      {/* Ambulance pin */}
      <div className="absolute left-2/3 top-1/3 -translate-x-1/2 -translate-y-1/2 text-center">
        <div
          className={`w-5 h-5 rounded-full ring-4 ${
            assigned
              ? "bg-emerald-500 ring-emerald-200 animate-bounce"
              : "bg-slate-400 ring-slate-200 animate-pulse"
          } mx-auto`}
        ></div>
        <p className="text-xs mt-2 text-slate-700 font-medium">
          {assigned ? "🚑 Ambulance (ETA 6m)" : "Searching..."}
        </p>
      </div>

      {/* Optional text overlay */}
      <div className="absolute bottom-3 right-4 text-[11px] text-slate-500 italic">
        Simulated map — replace with Google Maps or Leaflet later
      </div>
    </div>
  );
}
