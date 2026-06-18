import { useState } from "react";
import { Mail, Eye, EyeOff, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../lib/api";

/**
 * Color palette sampled directly from the reference login screenshot:
 * - Page background gradient: #e6c2c3 -> #c58585 -> #d3a09f -> #b87071
 * - Card surface gradient:    #e9c9ca -> #e4c1c1
 * - Left art panel:           #c07170 -> #be6c6b (flat dusty rose, white radial glow center)
 * - Toggle pill (inactive):   #e3baba
 * - Input field background:   #ebdedd
 * - Heading / dark maroon:    #4d1717
 * - Accent red ("Sync", links): #9c2b2b
 * - Button gradient:          #d15f5e -> #c24446
 */

export default function SignUpPage() {
  const [role, setRole] = useState("brand"); // "brand" | "creator"
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const navigate = useNavigate();

  const isCreator = role === "creator";

  const handleSubmit = async () => {
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    try {
      setLoading(true);
      console.log("button clicked");

      const response = await signup(email, password, name, role);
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
      className="min-h-screen w-full flex items-center justify-center p-6"
      style={{
        background:
          "linear-gradient(135deg, #e6c2c3 0%, #d8a9a8 35%, #c98f8f 65%, #b87071 100%)",
      }}
    >
      <div
        className="w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-white/30"
        style={{
          background: "linear-gradient(160deg, #e9c9ca 0%, #e4c1c1 100%)",
        }}
      >
        {/* Left panel — network art */}
        <div
          className="relative w-full md:w-[44%] min-h-[260px] md:min-h-[600px] m-3 rounded-2xl overflow-hidden"
          style={{
            background: "linear-gradient(160deg, #c5797a 0%, #be6c6b 100%)",
          }}
        >
          <NetworkArt />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
            <h2 className="text-white font-extrabold text-3xl md:text-4xl tracking-wide drop-shadow-sm">
              CREATORSYNC
            </h2>
            <p className="text-white/90 text-sm font-semibold mt-2 tracking-wide">
              connecting brands &amp; creators
            </p>
          </div>
        </div>

        {/* Right panel — form */}
        <div className="flex-1 p-8 md:p-10 flex flex-col">
          <div>
            <h1 className="text-lg font-bold" style={{ color: "#4d1717" }}>
              Creator<span style={{ color: "#9c2b2b" }}>Sync</span> AI
            </h1>
            <p className="text-sm mt-1" style={{ color: "#7a4a4a" }}>
              Create your account to get started
            </p>
          </div>

          {/* Role toggle */}
          <div
            className="mt-6 inline-flex rounded-full p-1 w-full max-w-xs"
            style={{ background: "#e3baba" }}
          >
            <button
              type="button"
              onClick={() => setRole("brand")}
              className="flex-1 text-sm font-medium py-2 rounded-full transition-colors duration-200"
              style={
                !isCreator
                  ? {
                      background: "#ffffff",
                      color: "#4d1717",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                    }
                  : { color: "#8a5a5a" }
              }
            >
              Brand
            </button>
            <button
              type="button"
              onClick={() => setRole("creator")}
              className="flex-1 text-sm font-medium py-2 rounded-full transition-colors duration-200"
              style={
                isCreator
                  ? {
                      background: "#ffffff",
                      color: "#4d1717",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                    }
                  : { color: "#8a5a5a" }
              }
            >
              Creator
            </button>
          </div>

          <h2
            className="mt-7 text-2xl font-extrabold"
            style={{ color: "#4d1717" }}
          >
            {isCreator ? "Creator Sign Up" : "Brand Sign Up"}
          </h2>

          <form
            className="mt-6 flex flex-col gap-5"
            onSubmit={(e) => e.preventDefault()}
          >
            {/* Name */}
            <Field label={isCreator ? "FULL NAME" : "COMPANY NAME"}>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
                placeholder={isCreator ? "Your name" : "Your company"}
                className="w-full rounded-xl px-4 py-3 pr-11 text-sm placeholder:text-[#b98787] focus:outline-none focus:ring-2 transition"
                style={{
                  background: "#ebdedd",
                  color: "#4d1717",
                  "--tw-ring-color": "#c24446",
                }}
              />
              <User
                className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: "#b98787" }}
              />
            </Field>

            {/* Email */}
            <Field label="EMAIL">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="your@handle.com"
                className="w-full rounded-xl px-4 py-3 pr-11 text-sm placeholder:text-[#b98787] focus:outline-none focus:ring-2 transition"
                style={{
                  background: "#ebdedd",
                  color: "#4d1717",
                  "--tw-ring-color": "#c24446",
                }}
              />
              <Mail
                className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: "#b98787" }}
              />
            </Field>

            {/* Password */}
            <Field label="PASSWORD">
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                className="w-full rounded-xl px-4 py-3 pr-11 text-sm placeholder:text-[#b98787] focus:outline-none focus:ring-2 transition"
                style={{
                  background: "#ebdedd",
                  color: "#4d1717",
                  "--tw-ring-color": "#c24446",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2"
                style={{ color: "#b98787" }}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </Field>

            {/* Confirm password */}
            <Field label="CONFIRM PASSWORD">
              <input
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                type={showConfirm ? "text" : "password"}
                placeholder="Re-enter your password"
                className="w-full rounded-xl px-4 py-3 pr-11 text-sm placeholder:text-[#b98787] focus:outline-none focus:ring-2 transition"
                style={{
                  background: "#ebdedd",
                  color: "#4d1717",
                  "--tw-ring-color": "#c24446",
                }}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2"
                style={{ color: "#b98787" }}
                aria-label={showConfirm ? "Hide password" : "Show password"}
              >
                {showConfirm ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </Field>

            <p className="text-xs -mt-1" style={{ color: "#7a4a4a" }}>
              By signing up, you agree to our{" "}
              <a
                href="#"
                className="font-medium hover:underline"
                style={{ color: "#9c2b2b" }}
              >
                Terms
              </a>{" "}
              and{" "}
              <a
                href="#"
                className="font-medium hover:underline"
                style={{ color: "#9c2b2b" }}
              >
                Privacy Policy
              </a>
              .
            </p>

            <button
              type="submit"
              className="mt-1 w-full rounded-full text-white font-bold py-3.5 shadow-lg transition-opacity duration-200 hover:opacity-95"
              style={{
                background: "linear-gradient(90deg, #d15f5e 0%, #c24446 100%)",
                boxShadow: "0 8px 20px rgba(194,68,70,0.35)",
              }}
              disabled={loading}
              onClick={handleSubmit}
            >
              {loading ? "Signing Up..." : "Sign up"}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm">
            <span style={{ color: "#7a4a4a" }}>
              Already have an account?{" "}
              <Link
                to={"/auth/login"}
                className="font-semibold hover:underline"
                style={{ color: "#9c2b2b" }}
              >
                Sign in
              </Link>
            </span>
            <a
              href="#"
              className="hover:underline"
              style={{ color: "#7a4a4a" }}
            >
              Need help?
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label
        className="block text-xs font-bold tracking-wide mb-2"
        style={{ color: "#7a4a4a" }}
      >
        {label}
      </label>
      <div className="relative">{children}</div>
    </div>
  );
}

function NetworkArt() {
  const nodes = [
    [25, 22],
    [70, 12],
    [55, 35],
    [85, 30],
    [50, 55],
    [15, 60],
    [90, 65],
    [38, 78],
    [72, 82],
    [62, 95],
    [10, 90],
  ];
  const edges = [
    [0, 2],
    [1, 2],
    [2, 3],
    [2, 4],
    [4, 5],
    [4, 6],
    [4, 7],
    [4, 8],
    [7, 9],
    [7, 10],
    [5, 7],
    [3, 6],
  ];

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full"
    >
      <defs>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="40" fill="url(#glow)" />
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          stroke="white"
          strokeOpacity="0.35"
          strokeWidth="0.3"
        />
      ))}
      {nodes.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i === 4 ? 2.2 : 1.1}
          fill="white"
          fillOpacity={i === 4 ? 0.95 : 0.8}
        />
      ))}
    </svg>
  );
}
