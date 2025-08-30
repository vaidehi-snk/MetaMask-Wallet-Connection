import React from "react";
import { useState, useEffect } from "react";
import "./SignInSignUp.css";

import user_icon from "../Assets/person.png";
import email_icon from "../Assets/email.png";
import password_icon from "../Assets/password.png";
import confirm_icon from "../Assets/confirm.png";

const SignInSignUp = () => {
  const [action, setAction] = useState("Sign Up");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [walletAddress, SetWalletAddress] = useState("");
  const [userEmail, setUserEmail] = useState("");

  const resetForm = () =>
    setForm({ name: "", email: "", password: "", confirm: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

  useEffect(() => {
    const { ethereum } = window;
    if (!ethereum) return;

    const handleAccountsChanged = (accounts) => {
      SetWalletAddress(accounts[0] || "");
    };

    ethereum.on("accountsChanged", handleAccountsChanged);
    return () =>
      ethereum.removeListener("accountsChanged", handleAccountsChanged);
  }, []);

  const connectWallet = async () => {
    if (!window.ethereum) return alert("Please install MetaMask");

    try {
      await window.ethereum.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });
      const accounts = await window.ethereum.request({
        method: "eth_accounts",
      });
      SetWalletAddress(accounts[0] || "");
    } catch (err) {
      console.error(err);
      alert("Failed to connect wallet");
    }
  };

  const handleSignUp = async () => {
    const { name, email, password, confirm } = form;
    if (!name || !email || !password || !confirm)
      return alert("All fields are required");
    if (!validateEmail(email)) return alert("Invalid email");
    if (password.length < 8)
      return alert("Password must be at least 8 characters");
    if (password !== confirm) return alert("Passwords do not match");

    const users = JSON.parse(localStorage.getItem("users") || "{}");
    users[email] = { name, password, walletAddress };
    localStorage.setItem("users", JSON.stringify(users));
    resetForm();
    setError("");
    setAction("Sign In");
  };

  const handleSignIn = () => {
    const { email, password } = form;
    if (!email || !password) return alert("All fields are required");

    const users = JSON.parse(localStorage.getItem("users") || "{}");
    const user = users[email];
    if (!user || user.password !== password)
      return alert("Invalid credentials");

    setUserEmail(email);
    resetForm();
    setError("");
    setAction("Dashboard");
  };

  const handleLinkWallet = () => {
    const users = JSON.parse(localStorage.getItem("users") || "{}");
    if (!userEmail) return alert("You must sign in first");

    const user = users[userEmail];
    if (walletAddress !== user.walletAddress && walletAddress) {
      user.walletAddress = walletAddress;
      users[userEmail] = user;
      localStorage.setItem("users", JSON.stringify(users));
      alert("Wallet linked successfully");
    }
  };

  const onBtnClick = (target) => {
    setError("");
    if (target === action) {
      // submit depending on active action
      if (action === "Sign Up") handleSignUp();
      else if (action === "Sign In") handleSignIn();
    } else {
      // switch mode and clear inputs
      resetForm();
      setError("");
      setAction(target);
    }
  };

  return (
    <div className="container fade-in-container">
      {action !== "Dashboard" ? (
        <>
          <div className="header">
            <div className="upperline"></div>
            <div className="text">{action}</div>
            <div className="underline"></div>
          </div>
          <div className="inputs">
            {action === "Sign Up" && (
              <div className="input">
                <img src={user_icon} alt="User Icon" />
                <input
                  name="name"
                  type="text"
                  placeholder="Full Name"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>
            )}

            <div className="input">
              <img src={email_icon} alt="" />
              <input
                name="email"
                type="email"
                placeholder="Email Id"
                value={form.email}
                onChange={handleChange}
              />
            </div>
            <div className="input">
              <img src={password_icon} alt="Password Icon" />
              <input
                name="password"
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
              />
            </div>
            {action === "Sign Up" && (
              <div className="input">
                <img src={confirm_icon} alt="Confirm Password Icon" />
                <input
                  name="confirm"
                  type="password"
                  placeholder="Confirm Password"
                  value={form.confirm}
                  onChange={handleChange}
                />
              </div>
            )}
          </div>
          {action === "Sign In" && (
            <div className="forgot-password">
              Forgot password? <span>Click here!</span>
            </div>
          )}
          {error && <div classname="error">{error}</div>}
          <div className="submit-container">
            <div
              className={
                action === "Sign Up" ? "toggle-btn active" : "toggle-btn"
              }
              onClick={() => onBtnClick("Sign Up")}
            >
              Sign Up
            </div>
            <div
              className={
                action === "Sign In" ? "toggle-btn active" : "toggle-btn"
              }
              onClick={() => onBtnClick("Sign In")}
            >
              Sign In
            </div>
          </div>
        </>
      ) : (
        <div className="dashboard">
          <h2>Dashboard</h2>
          <div className="primary-submit" type="button" onClick={connectWallet}>
            {walletAddress ? "Connected" : "Connect Wallet"}
          </div>
          {userEmail && !walletAddress && (
            <button onClick={handleLinkWallet}>
              Link Wallet to {userEmail}
            </button>
          )}
          {walletAddress && (
            <div>
              Signed in as: {userEmail} <br />
              Linked Wallet: {walletAddress}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SignInSignUp;
