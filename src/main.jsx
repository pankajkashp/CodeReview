import { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import App from "./App.jsx";
import { PageLoading } from "./components/layout/PageLoading.jsx";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/refine.css";

const Confirm = lazy(() => import("./components/shared/confirmation.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Logout = lazy(() => import("./pages/Logout.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/login" element={<Login />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/confirm" element={<Confirm />} />
        <Route path="/about" element={<App />} />
        <Route path="/dashboard" element={<App />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);