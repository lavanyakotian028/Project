import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { Mail, Lock, User, Phone, MapPin, Shield } from "lucide-react";

export default function UserLogin() {
  const navigate = useNavigate();
  const { loginUser, registerUser } = useAuth();

  const [isSignup, setIsSignup] = useState(false);
  const [location, setLocation] = useState("");
  const [locationReady, setLocationReady] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    number: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user", // default
  });

  // 🌍 Detect location only for users
  useEffect(() => {
    if (form.role !== "user") {
      setLocation("Location not required for this role");
      setLocationReady(true); // allow signup/login for doctor/admin
      return;
    }

    // If role is user → detect GPS
    if (!navigator.geolocation) {
      setLocation("Geolocation not supported. Please enter manually.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocation(`lat ${latitude.toFixed(2)}, lng ${longitude.toFixed(2)}`);
        setLocationReady(true);
      },
      () => {
        setLocation("Location access blocked. Enter manually.");
      },
      { timeout: 7000 }
    );
  }, [form.role]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleManualLocation = (e) => {
    setLocation(e.target.value);
    setLocationReady(e.target.value.trim().length > 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (isSignup) {
      if (
        !form.name ||
        !form.number ||
        !form.email ||
        !form.password ||
        !form.confirmPassword
      ) {
        setError("Please fill all fields!");
        return;
      }

      if (form.password !== form.confirmPassword) {
        setError("Passwords do not match!");
        return;
      }

      registerUser(form.email, form.password, form.name, form.number, form.role);
      redirectByRole(form.role);
      return;
    }

    // Login
    if (!form.email || !form.password) {
      setError("Please enter email and password!");
      return;
    }

    const loginResult = loginUser(form.email, form.password);
    if (!loginResult.success) {
      setError(loginResult.message || "Incorrect email or password!");
      return;
    }

    // ✅ Location check only for user role
    if (form.role === "user" && !locationReady) {
      setError("Please enable or enter your location!");
      return;
    }

    redirectByRole(loginResult.role);
  };

  // 🔁 Redirect based on role
  const redirectByRole = (role) => {
    switch (role) {
      case "user":
        navigate("/dashboard");
        break;
      case "doctor":
        navigate("/doctor-dashboard");
        break;
      case "admin":
        navigate("/admin-panel");
        break;
      default:
        navigate("/");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0b132b] via-[#1c2541] to-[#3a506b] text-gray-100 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#00b4d8_0%,transparent_60%)] opacity-40"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,#6fffe9_0%,transparent_70%)] opacity-40"></div>

      {/* SwiftCare Logo */}
      <button
        onClick={() => navigate("/")}
        className="absolute top-6 left-8 text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-sky-400 drop-shadow-[0_0_10px_#00ffff] hover:scale-105 transition-all duration-300"
      >
        SwiftCare 🚑
      </button>

      {/* Main Card */}
      <div className="relative z-10 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden w-[90%] max-w-5xl">
        {/* Illustration */}
        <div className="md:w-1/2 bg-gradient-to-br from-blue-900/40 to-sky-700/40 flex items-center justify-center p-10">
          <img
            src="https://cdn-icons-png.flaticon.com/512/2966/2966327.png"
            alt="Ambulance"
            className="w-[75%] max-w-md drop-shadow-[0_0_30px_#00ffff90]"
          />
        </div>

        {/* Form */}
        <div className="md:w-1/2 p-10 md:p-12 flex flex-col justify-center bg-white/5 backdrop-blur-xl">
          <h2 className="text-3xl font-extrabold mb-3 text-center text-white">
            {isSignup ? "Create Account" : "Welcome to SwiftCare"}
          </h2>
          <p className="text-center text-gray-300 mb-8">
            {isSignup
              ? "Join SwiftCare to access instant ambulance & doctor services."
              : "Login to your SwiftCare account and get quick medical help."}
          </p>

          {/* 🧩 Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-cyan-400 w-5 h-5" />
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={form.name}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-400 outline-none"
                  />
                </div>

                <div className="relative">
                  <Phone className="absolute left-3 top-3 text-cyan-400 w-5 h-5" />
                  <input
                    type="number"
                    name="number"
                    placeholder="Mobile Number"
                    value={form.number}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-400 outline-none"
                  />
                </div>

                {/* Role Dropdown */}
                <div className="relative">
                  <Shield className="absolute left-3 top-3 text-cyan-400 w-5 h-5" />
                  <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:ring-2 focus:ring-cyan-400 outline-none appearance-none"
                  >
                    <option value="user" className="text-gray-900">👤 User (Patient)</option>
                    <option value="doctor" className="text-gray-900">🩺 Doctor</option>
                    <option value="admin" className="text-gray-900">🏥 Admin</option>
                  </select>
                </div>
              </>
            )}

            {/* Email + Password */}
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-cyan-400 w-5 h-5" />
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={form.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-400 outline-none"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-3 text-cyan-400 w-5 h-5" />
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-400 outline-none"
              />
            </div>

            {isSignup && (
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-cyan-400 w-5 h-5" />
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm Password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-400 outline-none"
                />
              </div>
            )}

            {/* 📍 Location Field */}
            <div className="relative">
              <MapPin className="absolute left-3 top-3 text-cyan-400 w-5 h-5" />
              <input
                type="text"
                placeholder={
                  form.role === "user"
                    ? "Detecting or enter manually..."
                    : "Not required for this role"
                }
                value={location}
                onChange={handleManualLocation}
                disabled={form.role !== "user"}
                className={`w-full pl-10 pr-4 py-3 rounded-xl border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-400 outline-none ${
                  form.role === "user"
                    ? "bg-white/10"
                    : "bg-gray-600/40 cursor-not-allowed opacity-60"
                }`}
              />
            </div>

            {/* Error Message */}
            {error && (
              <p className="text-center text-sm text-red-400 bg-red-900/20 py-2 rounded-xl border border-red-500/30">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={form.role === "user" && !locationReady}
              className={`w-full mt-3 py-3 rounded-xl font-semibold shadow-[0_0_20px_rgba(0,255,255,0.3)] transition-all duration-300 ${
                form.role === "user" && !locationReady
                  ? "bg-gray-600/40 text-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:scale-105"
              }`}
            >
              {isSignup ? "Sign Up" : "Login"}
            </button>
          </form>

          {/* Toggle Login / Signup */}
          <div className="text-center mt-4">
            <button
              onClick={() => {
                setIsSignup(!isSignup);
                setError("");
              }}
              className="text-sm text-white hover:underline"
            >
              {isSignup
                ? "Already have an account? Sign In"
                : "Don’t have an account? Sign Up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
