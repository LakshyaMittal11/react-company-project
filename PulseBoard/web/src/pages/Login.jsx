import { useState } from "react";

import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  Activity,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "../styles/auth.css";


function Login() {

  const { login } = useAuth();

  const navigate = useNavigate();

  // Get signup success message
  const location = useLocation();

  const successMessage = location.state?.message;


  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  // Handle input changes
  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };


  // Submit login form
  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      await login(formData);

      navigate("/dashboard", {
        replace: true,
      });

    } catch (err) {

      setError(
        err.response?.data?.error?.message ||
        "Unable to login. Please try again."
      );

    } finally {

      setLoading(false);

    }
  };


  return (
    <div className="auth-page">

      <div className="auth-card">

        <Link to="/" className="auth-brand">
          <Activity size={30} />
          <span>PulseBoard</span>
        </Link>


        <h1>Welcome back</h1>

        <p className="auth-subtitle">
          Sign in to manage your services and incidents.
        </p>


        {/* Signup Success Message */}
        {successMessage && !error && (
          <div className="auth-success">
            {successMessage}
          </div>
        )}


        {/* Error Message */}
        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}


        <form onSubmit={handleSubmit}>

          {/* Email Address */}
          <div className="form-group">

            <label htmlFor="email">
              Email Address
            </label>

            <div className="input-wrapper">

              <Mail size={18} />

              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />

            </div>

          </div>


          {/* Password */}
          <div className="form-group">

            <label htmlFor="password">
              Password
            </label>

            <div className="input-wrapper">

              <Lock size={18} />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                aria-label="Toggle password visibility"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />
                }
              </button>

            </div>

          </div>


          {/* Login Button */}
          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >

            {loading ? "Signing in..." : "Sign In"}

            {!loading && <ArrowRight size={18} />}

          </button>

        </form>


        <p className="auth-footer">

          Don't have an account?{" "}

          <Link to="/signup">
            Create Account
          </Link>

        </p>

      </div>

    </div>
  );
}

export default Login;