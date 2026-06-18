import { useState } from "react";
import { login } from "../lib/api";
import { Link, useNavigate } from "react-router-dom";

// ─── SVG Network Illustration ───────────────────────────────────────────────
function NetworkIllustration() {
  return (
    <svg
      viewBox="0 0 380 500"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full absolute inset-0"
    >
      <defs>
        <radialGradient id="bgGrad" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor="#f5c5c5" />
          <stop offset="100%" stopColor="#b86060" />
        </radialGradient>
        <radialGradient id="glow1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glow2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffdede" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#ffdede" stopOpacity="0" />
        </radialGradient>
        <filter id="soft">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* Background */}
      <rect width="380" height="500" fill="url(#bgGrad)" />

      {/* Ambient glows */}
      <ellipse
        cx="190"
        cy="180"
        rx="120"
        ry="120"
        fill="url(#glow1)"
        filter="url(#soft)"
      />
      <ellipse
        cx="100"
        cy="380"
        rx="80"
        ry="80"
        fill="url(#glow2)"
        filter="url(#soft)"
      />
      <ellipse
        cx="300"
        cy="80"
        rx="60"
        ry="60"
        fill="url(#glow2)"
        filter="url(#soft)"
      />

      {/* Hub → node lines */}
      {[
        [190, 248, 80, 130, "0.35", "1.2"],
        [190, 248, 300, 140, "0.35", "1.2"],
        [190, 248, 60, 300, "0.30", "1"],
        [190, 248, 320, 290, "0.30", "1"],
        [190, 248, 130, 400, "0.25", "1"],
        [190, 248, 280, 400, "0.25", "1"],
        [190, 248, 190, 90, "0.30", "1"],
      ].map(([x1, y1, x2, y2, op, w], i) => (
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={`rgba(255,255,255,${op})`}
          strokeWidth={w}
        />
      ))}

      {/* Node → node lines */}
      {[
        [80, 130, 300, 140],
        [80, 130, 60, 300],
        [300, 140, 320, 290],
        [60, 300, 130, 400],
        [320, 290, 280, 400],
        [190, 90, 80, 130],
        [190, 90, 300, 140],
        [130, 400, 280, 400],
      ].map(([x1, y1, x2, y2], i) => (
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="0.8"
        />
      ))}

      {/* Outer tiny nodes */}
      {[
        [50, 80, 4, "0.25"],
        [340, 50, 3, "0.20"],
        [360, 200, 4, "0.20"],
        [20, 220, 3, "0.20"],
        [160, 460, 4, "0.20"],
        [340, 440, 3, "0.20"],
        [30, 430, 4, "0.20"],
      ].map(([cx, cy, r, op], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill={`rgba(255,255,255,${op})`}
        />
      ))}

      {/* Lines to tiny outer nodes */}
      {[
        [80, 130, 50, 80],
        [300, 140, 340, 50],
        [320, 290, 360, 200],
        [60, 300, 20, 220],
        [130, 400, 30, 430],
        [280, 400, 340, 440],
        [280, 400, 160, 460],
      ].map(([x1, y1, x2, y2], i) => (
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="0.7"
        />
      ))}

      {/* Secondary nodes (outer ring) */}
      {[
        { cx: 80, cy: 130, r1: 10, r2: 6 },
        { cx: 300, cy: 140, r1: 10, r2: 6 },
        { cx: 60, cy: 300, r1: 9, r2: 5 },
        { cx: 320, cy: 290, r1: 9, r2: 5 },
        { cx: 130, cy: 400, r1: 9, r2: 5 },
        { cx: 280, cy: 400, r1: 9, r2: 5 },
        { cx: 190, cy: 90, r1: 10, r2: 6 },
      ].map(({ cx, cy, r1, r2 }, i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r1} fill="rgba(255,255,255,0.30)" />
          <circle cx={cx} cy={cy} r={r2} fill="rgba(255,255,255,0.60)" />
        </g>
      ))}

      {/* Central hub */}
      <circle cx="190" cy="248" r="30" fill="rgba(255,255,255,0.12)" />
      <circle cx="190" cy="248" r="20" fill="rgba(255,255,255,0.22)" />
      <circle cx="190" cy="248" r="12" fill="rgba(255,255,255,0.55)" />
      <circle cx="190" cy="248" r="6" fill="#fff" />

      {/* Hub labels */}
      <text
        x="190"
        y="294"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontSize="25"
        fontWeight="600"
        fill="rgba(255,255,255,0.85)"
        letterSpacing="1.5"
      >
        CREATORSYNC
      </text>
      <text
        x="190"
        y="310"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontSize="11"
        fontWeight="600"
        fill="rgba(255,255,255,0.55)"
        letterSpacing="0.5"
      >
        connecting brands &amp; creators
      </text>
    </svg>
  );
}

// ─── Main Login Page ─────────────────────────────────────────────────────────
export default function LoginPage() {
  const [activeTab, setActiveTab] = useState("brand");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const placeholders = {
    Brand: "you@brand.com",
    Creator: "your@handle.com",
  };

  const handleLogin = async (email, password) => {
    try {
      setLoading(true);
      console.log("button clicked")

      const response = await login(email, password, activeTab);
      if (response) {
        navigate("/");
      }
      setLoading(false);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-5"
      style={{
        background:
          "linear-gradient(135deg, #e8c4c4 0%, #d4a0a0 30%, #c98b8b 60%, #b87070 100%)",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Card */}
      <div
        className="flex w-full max-w-3xl overflow-hidden"
        style={{
          borderRadius: "24px",
          border: "1px solid rgba(255,255,255,0.4)",
          background: "rgba(253, 240, 240, 0.55)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          boxShadow: "0 20px 60px rgba(160, 80, 80, 0.25)",
          minHeight: "500px",
        }}
      >
        {/* ── Left Panel: Network Illustration ── */}
        <div
          className="relative overflow-hidden"
          style={{
            width: "48%",
            borderRadius: "18px",
            margin: "10px",
            background:
              "linear-gradient(160deg, #f5d0d0 0%, #e8a8a8 40%, #d48080 80%, #c06060 100%)",
            flexShrink: 0,
          }}
        >
          <NetworkIllustration />
        </div>

        {/* ── Right Panel: Login Form ── */}
        <div
          className="flex flex-col justify-center"
          style={{ width: "52%", padding: "44px 40px" }}
        >
          {/* Logo */}
          <div
            style={{
              fontSize: "15px",
              fontWeight: 700,
              color: "#7a3030",
              marginBottom: "6px",
              letterSpacing: "-0.3px",
            }}
          >
            Creator<span style={{ color: "#c04040" }}>Sync</span> AI
          </div>

          <p
            style={{ fontSize: "13px", color: "#a07070", marginBottom: "28px" }}
          >
            Welcome back — sign in to your account
          </p>

          {/* Brand / Creator Tab Switcher */}
          <div
            className="flex"
            style={{
              background: "rgba(200, 120, 120, 0.15)",
              borderRadius: "50px",
              padding: "4px",
              marginBottom: "28px",
              border: "1px solid rgba(200, 120, 120, 0.2)",
            }}
          >
            {["brand", "creator"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  flex: 1,
                  textAlign: "center",
                  padding: "8px 0",
                  borderRadius: "50px",
                  fontSize: "13px",
                  fontWeight: 500,
                  cursor: "pointer",
                  border: "none",
                  transition: "all 0.25s ease",
                  background: activeTab === tab ? "#fff" : "transparent",
                  color: activeTab === tab ? "#b04040" : "#a05555",
                  boxShadow:
                    activeTab === tab
                      ? "0 2px 10px rgba(160,80,80,0.18)"
                      : "none",
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Heading */}
          <h2
            style={{
              fontSize: "26px",
              fontWeight: 700,
              color: "#6b2525",
              marginBottom: "20px",
              letterSpacing: "-0.5px",
            }}
          >
            {activeTab} Login
          </h2>

          {/* Email Field */}
          <div style={{ marginBottom: "14px" }}>
            <label
              style={{
                display: "block",
                fontSize: "11px",
                fontWeight: 600,
                color: "#8a4444",
                marginBottom: "6px",
                letterSpacing: "0.6px",
                textTransform: "uppercase",
              }}
            >
              Email
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={placeholders[activeTab]}
                style={{
                  width: "100%",
                  padding: "11px 38px 11px 14px",
                  borderRadius: "10px",
                  border: "1.5px solid rgba(180, 100, 100, 0.25)",
                  background: "rgba(255, 255, 255, 0.7)",
                  color: "#5a2020",
                  fontSize: "14px",
                  fontFamily: "Inter, sans-serif",
                  outline: "none",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#c06060";
                  e.target.style.background = "rgba(255,255,255,0.9)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "rgba(180,100,100,0.25)";
                  e.target.style.background = "rgba(255,255,255,0.7)";
                }}
              />
              <span
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#c08080",
                  fontSize: "15px",
                  pointerEvents: "none",
                }}
              >
                ✉
              </span>
            </div>
          </div>

          {/* Password Field */}
          <div style={{ marginBottom: "10px" }}>
            <label
              style={{
                display: "block",
                fontSize: "11px",
                fontWeight: 600,
                color: "#8a4444",
                marginBottom: "6px",
                letterSpacing: "0.6px",
                textTransform: "uppercase",
              }}
            >
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: "100%",
                  padding: "11px 38px 11px 14px",
                  borderRadius: "10px",
                  border: "1.5px solid rgba(180, 100, 100, 0.25)",
                  background: "rgba(255, 255, 255, 0.7)",
                  color: "#5a2020",
                  fontSize: "14px",
                  fontFamily: "Inter, sans-serif",
                  outline: "none",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#c06060";
                  e.target.style.background = "rgba(255,255,255,0.9)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "rgba(180,100,100,0.25)";
                  e.target.style.background = "rgba(255,255,255,0.7)";
                }}
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "#c08080",
                  fontSize: "14px",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>
          </div>

          {/* Forgot Password */}
          <div style={{ textAlign: "right", marginBottom: "22px" }}>
            <a
              href="#"
              style={{
                fontSize: "12px",
                color: "#b05050",
                textDecoration: "none",
                fontWeight: 500,
              }}
            >
              Forgot password?
            </a>
          </div>

          {/* Sign In Button */}
          <button
            style={{
              width: "100%",
              padding: "13px",
              borderRadius: "50px",
              background: "linear-gradient(135deg, #d46060 0%, #c04040 100%)",
              color: "#fff",
              fontSize: "15px",
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
              letterSpacing: "0.3px",
              boxShadow: "0 4px 20px rgba(180,60,60,0.35)",
              transition: "opacity 0.2s, transform 0.15s",
            }}
            onMouseEnter={(e) => {
              e.target.style.opacity = "0.9";
              e.target.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              e.target.style.opacity = "1";
              e.target.style.transform = "translateY(0)";
            }}
            onClick={() => handleLogin(email, password)}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

          {/* Bottom Links */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "20px",
            }}
          >
            <Link
              to={"/auth/register"}
              style={{
                fontSize: "12px",
                color: "#a06060",
                textDecoration: "none",
                fontWeight: 500,
              }}
            >
              Create an account
            </Link>
            <a
              href="#"
              style={{
                fontSize: "12px",
                color: "#a06060",
                textDecoration: "none",
                fontWeight: 500,
              }}
            >
              Need help?
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
