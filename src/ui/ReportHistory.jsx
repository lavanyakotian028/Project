import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx"; // ✅ import your AuthContext

export default function ReportHistory({ patientEmail }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [reports, setReports] = useState([]);

  // 🩺 Load reports for a specific patient or logged-in user
  useEffect(() => {
    const allReports = JSON.parse(localStorage.getItem("reports")) || [];

    if (patientEmail) {
      // doctor view (specific patient)
      const patientReports = allReports.filter(
        (r) => r.email === patientEmail
      );
      setReports(patientReports);
    } else if (user?.email) {
      // logged-in user (self view)
      const userReports = allReports.filter((r) => r.email === user.email);
      setReports(userReports);
    }
  }, [patientEmail, user]);

  // 🔹 Smart back navigation based on role
  const handleBack = () => {
    if (user?.role === "doctor") navigate("/doctor-dashboard");
    else if (user?.role === "admin") navigate("/admin-dashboard");
    else navigate("/dashboard");
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 space-y-6">
      <h1 className="text-2xl font-bold text-teal-600 mb-4">
        🧾 Report History
      </h1>

      {reports.length === 0 ? (
        <p className="text-gray-500">No reports available yet.</p>
      ) : (
        <div className="space-y-4">
          {reports.map((report, index) => (
            <div
              key={index}
              className="border border-gray-200 rounded-lg p-4 bg-gray-50"
            >
              <h3 className="font-semibold text-gray-700 mb-1">
                Report #{index + 1}
              </h3>
              <p className="text-sm text-gray-600">
                <strong>Date:</strong> {report.date}
              </p>
              <p className="text-sm text-gray-600 mt-2">
                <strong>Summary:</strong> {report.summary}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Back Button */}
      <div className="mt-6 text-center">
        <button
          onClick={handleBack}
          className="bg-teal-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-teal-600 transition"
        >
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}
