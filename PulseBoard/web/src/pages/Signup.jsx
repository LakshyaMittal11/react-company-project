import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Activity,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "../styles/auth.css";

function Signup() {

  const { signup } = useAuth();

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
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


  // Submit signup form

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");


    // Password confirmation

    if (
      formData.password !== formData.confirmPassword
    ) {

      setError("Passwords do not match.");

      return;
    }


    // Password validation

    if (formData.password.length < 6) {

      setError(
        "Password must contain at least 6 characters."
      );

      return;
    }


    setLoading(true);

    try {

      const response = await signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });


      // Redirect to login after signup

      navigate("/login", {
        replace: true,
        state: {
          message: response.message,
        },
      });

    } catch (err) {

      setError(
        err.response?.data?.error?.message ||
        "Registration failed. Please try again."
      );

    } finally {

      setLoading(false);

    }
  };


  return (
    <div className="login-page signup-page">

      {/* Left Side */}

      <aside className="login-sidebar">

        <Link to="/" className="login-brand">

          <Activity size={30} />

          <span>PulseBoard</span>

        </Link>


        {/* Signup Introduction */}

        <div className="login-intro">

          <span className="login-intro-label">

            SERVICE MONITORING

          </span>

          <h2>

            Manage your services in one place.

          </h2>

          <p>

            Create your engineer account and start
            managing services and incidents.

          </p>


          {/* Platform Features */}

          <div className="signup-features">

            <div className="signup-feature">

              <CheckCircle size={19} />

              <span>Monitor service status</span>

            </div>


            <div className="signup-feature">

              <CheckCircle size={19} />

              <span>Manage and resolve incidents</span>

            </div>


            <div className="signup-feature">

              <CheckCircle size={19} />

              <span>Track assigned tickets</span>

            </div>


            <div className="signup-feature">

              <CheckCircle size={19} />

              <span>Share public service status</span>

            </div>

          </div>

        </div>


        {/* Sidebar Footer */}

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


            {/* Form Heading */}

            <div className="login-form-heading">

              <h1>Create Account</h1>

              <p>

                Register your engineer account.

              </p>

            </div>


            {/* Error Message */}

            {error && (

              <div className="auth-error" role="alert">

                {error}

              </div>

            )}


            <form onSubmit={handleSubmit}>

              {/* Full Name */}

              <div className="form-group">

                <label htmlFor="name">

                  Full Name

                </label>

                <div className="input-wrapper">

                  <User size={18} />

                  <input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    minLength={2}
                    maxLength={100}
                    required
                  />

                </div>

              </div>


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
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={6}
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

                <small className="signup-password-hint">

                  Use at least 6 characters.

                </small>

              </div>


              {/* Confirm Password */}

              <div className="form-group">

                <label htmlFor="confirmPassword">

                  Confirm Password

                </label>

                <div className="input-wrapper">

                  <Lock size={18} />

                  <input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                </div>

              </div>


              {/* Create Account Button */}

              <button
                type="submit"
                className="auth-button"
                disabled={loading}
              >

                {loading
                  ? "Creating account..."
                  : "Create Account"
                }

                {!loading && <ArrowRight size={18} />}

              </button>

            </form>


            {/* Login Link */}

            <p className="auth-footer">

              Already have an account?{" "}

              <Link to="/login">

                Sign In

              </Link>

            </p>

          </div>

        </div>

      </main>

    </div>
  );
}

export default Signup;