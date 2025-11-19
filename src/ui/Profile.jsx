import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Profile() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [editable, setEditable] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    number: "",
    photo: null,
  });

  const canEdit = user?.role === "user";
  const canView = user?.role === "user" || user?.role === "doctor";

  useEffect(() => {
    if (user?.email) {
      const saved = JSON.parse(localStorage.getItem(`profile_${user.email}`));
      if (saved) setProfile(saved);
      else setProfile({ name: "", email: user.email, number: "", photo: null });
    }
  }, [user]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setProfile({ ...profile, photo: reader.result });
    reader.readAsDataURL(file);
  };

  const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleSave = () => {
    if (user?.email) {
      localStorage.setItem(`profile_${user.email}`, JSON.stringify(profile));
      setEditable(false);
      alert("✅ Profile saved successfully!");
    }
  };

  const handleGoBack = () => {
    if (user.role === "doctor") navigate("/doctor-dashboard");
    else navigate("/dashboard");
  };

  const initialLetter = profile.name ? profile.name[0].toUpperCase() : "?";

  if (!canView) return null; // 🚫 Admin can't see this page at all

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden text-gray-100 bg-gradient-to-br from-[#0b132b] via-[#1c2541] to-[#3a506b]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#00b4d8_0%,transparent_70%)] opacity-25"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,#6fffe9_0%,transparent_70%)] opacity-25"></div>

      <div className="relative z-10 bg-white/10 backdrop-blur-2xl rounded-3xl shadow-[0_0_30px_rgba(0,255,255,0.15)] p-10 w-full max-w-lg border border-white/20">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-sky-500 text-center mb-8 drop-shadow-[0_0_10px_#00ffff90]">
          🧍 SwiftCare Profile
        </h1>

        {/* Profile Photo */}
        <div className="relative w-36 h-36 mx-auto mb-6">
          {profile.photo ? (
            <img
              src={profile.photo}
              alt="Profile"
              className="w-36 h-36 rounded-full object-cover border-4 border-cyan-400 shadow-[0_0_20px_rgba(0,255,255,0.4)]"
            />
          ) : (
            <div className="w-36 h-36 rounded-full bg-gradient-to-br from-cyan-500 to-sky-400 text-white flex items-center justify-center text-5xl font-bold shadow-[0_0_25px_rgba(0,255,255,0.4)]">
              {initialLetter}
            </div>
          )}
          {editable && canEdit && (
            <label className="absolute bottom-0 right-0 bg-cyan-600 text-white px-3 py-1 rounded-full text-xs cursor-pointer shadow hover:bg-cyan-700 transition">
              Change
              <input type="file" className="hidden" onChange={handlePhotoChange} />
            </label>
          )}
        </div>

        {/* Profile Info */}
        <div className="space-y-5 text-left">
          <InputField label="Full Name" name="name" value={profile.name} editable={editable && canEdit} onChange={handleChange} />
          <InputField label="Email" name="email" value={profile.email} disabled />
          <InputField label="Phone Number" name="number" value={profile.number} editable={editable && canEdit} onChange={handleChange} />
        </div>

        {/* Buttons */}
        <div className="flex justify-between items-center mt-10">
          {canEdit && (
            !editable ? (
              <button
                onClick={() => setEditable(true)}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-red-500 text-white font-semibold shadow-[0_0_15px_rgba(255,160,0,0.4)] hover:scale-105 transition-all"
              >
                ✏️ Edit Profile
              </button>
            ) : (
              <button
                onClick={handleSave}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 text-white font-semibold shadow-[0_0_15px_rgba(0,255,255,0.4)] hover:scale-105 transition-all"
              >
                💾 Save Changes
              </button>
            )
          )}
          <button
            onClick={handleGoBack}
            className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-300 font-semibold shadow-[0_0_10px_rgba(0,255,255,0.2)] transition-all"
          >
            🔙 Go Back
          </button>
        </div>
      </div>
    </div>
  );
}

// Reusable Input Field Component
function InputField({ label, name, value, editable, onChange, disabled }) {
  return (
    <div>
      <label className="text-sm font-semibold text-cyan-300">{label}</label>
      <input
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled || !editable}
        className={`w-full px-4 py-2 mt-1 rounded-xl border focus:outline-none placeholder-gray-400 ${
          editable
            ? "border-cyan-400 focus:ring-2 focus:ring-cyan-400 bg-white/5 text-white"
            : "border-white/10 bg-white/5 text-gray-300 cursor-not-allowed"
        }`}
      />
    </div>
  );
}
