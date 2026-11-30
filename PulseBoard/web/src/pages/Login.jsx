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
  ArrowLeft,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "../styles/auth.css";

function Login() {

  const { login } = useAuth();

  const navigate = useNavigate();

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
    <div className="login-page">

      {/* Left Side */}

      <aside className="login-sidebar">

        <Link to="/" className="login-brand">

          <Activity size={30} />

          <span>PulseBoard</span>

        </Link>


        <div className="login-intro">

          <span className="login-intro-label">
            SERVICE MONITORING
          </span>

          <h2>
            Service & Incident Management
          </h2>

          <p>
            Monitor your services, manage incidents
            and keep your systems running.
          </p>


          {/* Decorative Activity Graph */}

          <div className="login-graph">

            <svg
              viewBox="0 0 400 120"
              fill="none"
              aria-hidden="true"
            >

              <path
                d="M0 30 H400 M0 60 H400 M0 90 H400"
                stroke="#ffffff"
                strokeOpacity="0.08"
              />

              <path
                d="M0 65 H65 L80 48 L95 65 H145
                   L165 20 L185 100 L205 45 L225 65
                   H285 L305 38 L325 65 H400"
                stroke="#81b59a"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

            </svg>

          </div>

        </div>


        <div className="login-sidebar-footer">

          <span>
            © {new Date().getFullYear()} PulseBoard
          </span>

          <span>Service Status Platform</span>

        </div>

      </aside>


      {/* Right Side */}

      <main className="login-main">

        <div className="login-topbar">

          <Link to="/" className="login-back-link">

            <ArrowLeft size={17} />

            Back to Public Status

          </Link>

        </div>


        <div className="login-form-container">

          <div className="login-form-card">

            <div className="login-form-heading">

              <h1>Login</h1>

              <p>
                Sign in to your engineer account.
              </p>

            </div>


            {/* Signup Success Message */}

            {successMessage && !error && (

              <div className="auth-success" role="status">

                {successMessage}

              </div>

            )}


            {/* Error Message */}

            {error && (

              <div className="auth-error" role="alert">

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


            {/* Signup Link */}

            <p className="auth-footer">

              Don't have an account?{" "}

              <Link to="/signup">

                Create Account

              </Link>

            </p>

          </div>

        </div>

      </main>

    </div>
  );
}

export default Login;