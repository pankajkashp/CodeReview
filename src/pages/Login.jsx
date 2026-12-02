import { useState } from "react";
import supabase from "../lib/supabaseClient.js";
import { getFriendlyAuthErrorMessage } from "../lib/authErrors.js";
import { Link, useNavigate } from "react-router-dom";
import "../styles/login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/confirm"
          }
        });
        if (signUpError) throw signUpError;
        setSuccessMsg("Check your inbox for a link to confirm your email.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          throw signInError;
        }

        // Direct navigation to Dashboard without bouncing through home (Part 5)
        navigate("/dashboard");
      }
    } catch (err) {
      setError(getFriendlyAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">

      <Link to="/" className="login-brand">
        <span className="brand-glyph" aria-hidden="true">◇</span>
        <span>CodeSage</span>
      </Link>

      <div className="login-card">
        <header className="login-header">
          <h1>{isSignUp ? "Create your account" : "Sign in to CodeSage"}</h1>
          <p>
            {isSignUp
              ? "Start reviewing your code in a minute."
              : "Welcome back. Pick up where you left off."}
          </p>
        </header>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="At least 6 characters"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="login-submit" type="submit" disabled={loading}>
            {loading
              ? "Please wait…"
              : isSignUp
                ? "Create account"
                : "Sign in"}
          </button>

          {(error || successMsg) && (
            <div className={`login-feedback ${error ? "is-error" : "is-success"}`} role="status">
              {error || successMsg}
            </div>
          )}
        </form>

        <footer className="login-footer">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError("");
              setSuccessMsg("");
            }}
          >
            {isSignUp
              ? "Already have an account? Sign in"
              : "New to CodeSage? Create an account"}
          </button>
        </footer>
      </div>
    </div>
  );
}