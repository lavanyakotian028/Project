import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // ✅ Load last active user on app start
  useEffect(() => {
    const activeUser = localStorage.getItem("activeUser");
    if (activeUser) {
      const storedUser = JSON.parse(
        localStorage.getItem(`swiftcareUser_${activeUser}`)
      );
      if (storedUser) setUser(storedUser);
    }

    // 🩺 Preload Admin and Doctor Accounts (only once)
    if (!localStorage.getItem("swiftcareUser_admin@swiftcare.com")) {
      localStorage.setItem(
        "swiftcareUser_admin@swiftcare.com",
        JSON.stringify({
          email: "admin@swiftcare.com",
          password: "admin123",
          role: "admin",
          name: "System Admin",
        })
      );
    }

    if (!localStorage.getItem("swiftcareUser_dr.john@swiftcare.com")) {
      localStorage.setItem(
        "swiftcareUser_dr.john@swiftcare.com",
        JSON.stringify({
          email: "dr.john@swiftcare.com",
          password: "swift@123",
          role: "doctor",
          name: "Dr. John Doe",
          specialization: "Cardiologist",
        })
      );
    }
  }, []);

  // 🔹 LOGIN
  const loginUser = (email, password) => {
    const storedUser = JSON.parse(localStorage.getItem(`swiftcareUser_${email}`));
    if (storedUser && storedUser.password === password) {
      setUser(storedUser);
      localStorage.setItem("activeUser", email);
      return { success: true, role: storedUser.role };
    } else {
      return { success: false, message: "Incorrect email or password!" };
    }
  };

  // 🔹 REGISTER NEW USER (only role = user)
  const registerUser = (email, password, name, number, role = "user") => {
    const newUser = { email, password, name, number, role };
    localStorage.setItem(`swiftcareUser_${email}`, JSON.stringify(newUser));
    localStorage.setItem("activeUser", email);

    // Create profile entry
    localStorage.setItem(
      `profile_${email}`,
      JSON.stringify({
        name,
        email,
        number,
        photo: null,
      })
    );

    setUser(newUser);
  };

  // 🔹 LOGOUT
  const logout = () => {
    localStorage.removeItem("activeUser");
    setUser(null);
  };

  // 🔹 CHANGE PASSWORD
  const changePassword = (oldPass, newPass) => {
    if (!user?.email)
      return { success: false, message: "User not found." };

    const storedUser = JSON.parse(
      localStorage.getItem(`swiftcareUser_${user.email}`)
    );
    if (!storedUser)
      return { success: false, message: "User not found." };

    if (storedUser.password === oldPass) {
      storedUser.password = newPass;
      localStorage.setItem(
        `swiftcareUser_${user.email}`,
        JSON.stringify(storedUser)
      );
      setUser(storedUser);
      return { success: true, message: "✅ Password changed successfully!" };
    } else {
      return { success: false, message: "❌ Old password is incorrect." };
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loginUser, registerUser, logout, changePassword }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
