import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const staticUsers = [
  {
    id: 1,
    name: "OTA Administrator",
    email: "admin@otapickleball.com",
    password: "admin123",
    role: "Admin",
  },
  {
    id: 2,
    name: "OTA Staff",
    email: "staff@otapickleball.com",
    password: "staff123",
    role: "Staff",
  },
];

export default function StaffAdminLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const account = staticUsers.find(
      (user) =>
        user.email.toLowerCase() === form.email.trim().toLowerCase() &&
        user.password === form.password
    );

    if (!account) {
      setError("Invalid email or password.");
      setLoading(false);
      return;
    }

    const userData = {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
    };

    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("role", account.role.toLowerCase());

    // Static demo token only; this is not Laravel authentication.
    localStorage.setItem("token", `static-demo-${account.role.toLowerCase()}`);

    if (account.role === "Admin") {
      navigate("/admin");
    } else {
      navigate("/staff");
    }

    setLoading(false);
  };

  return (
    <div className="container-fluid min-vh-100 bg-light d-flex align-items-center justify-content-center py-4">
      <div className="row w-100 justify-content-center">
        <div className="col-11 col-sm-9 col-md-6 col-lg-4">
          <div className="card border-0 shadow-lg rounded-4">
            <div className="card-body p-4 p-md-5">
              {/* HEADER */}
              <div className="text-center mb-4">
                <div
                  className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3 shadow-sm"
                  style={{ width: "75px", height: "75px" }}
                >
                  <i className="bi bi-shield-lock fs-1"></i>
                </div>

                <h3 className="fw-bold text-primary mb-1">OTA PICKLEBALL</h3>

                <h5 className="fw-semibold text-dark">Admin & Staff Login</h5>

                <p className="text-secondary small">
                  Sign in to access the management system.
                </p>
              </div>

              {/* ERROR */}
              {error && (
                <div className="alert alert-danger small">
                  <i className="bi bi-exclamation-circle me-2"></i>
                  {error}
                </div>
              )}

              {/* FORM */}
              <form onSubmit={handleLogin}>
                {/* EMAIL */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Email Address
                  </label>

                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <i className="bi bi-envelope text-primary"></i>
                    </span>

                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      placeholder="Enter your email"
                      value={form.email}
                      onChange={handleChange}
                      autoComplete="username"
                      required
                    />
                  </div>
                </div>

                {/* PASSWORD */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">Password</label>

                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <i className="bi bi-lock text-primary"></i>
                    </span>

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      className="form-control"
                      placeholder="Enter your password"
                      value={form.password}
                      onChange={handleChange}
                      autoComplete="current-password"
                      required
                    />

                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <i
                        className={`bi ${
                          showPassword ? "bi-eye-slash" : "bi-eye"
                        }`}
                      ></i>
                    </button>
                  </div>
                </div>

                {/* LOGIN */}
                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 fw-semibold mt-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Signing in...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-box-arrow-in-right me-2"></i>
                      Sign In
                    </>
                  )}
                </button>
              </form>

              <hr className="my-4" />

              {/* STATIC ACCOUNT DETAILS */}
              <div className="bg-light rounded-3 p-3">
                <h6 className="fw-bold mb-3">
                  <i className="bi bi-info-circle text-primary me-2"></i>
                  Demo Login Accounts
                </h6>

                <div className="mb-3">
                  <span className="badge bg-primary mb-2">ADMIN</span>
                  <div className="small">
                    <strong>Email:</strong> admin@otapickleball.com
                  </div>
                  <div className="small">
                    <strong>Password:</strong> admin123
                  </div>
                </div>

                <hr />

                <div>
                  <span className="badge bg-success mb-2">STAFF</span>
                  <div className="small">
                    <strong>Email:</strong> staff@otapickleball.com
                  </div>
                  <div className="small">
                    <strong>Password:</strong> staff123
                  </div>
                </div>
              </div>

              <div className="text-center mt-4">
                <Link
                  to="/"
                  className="text-decoration-none text-secondary small"
                >
                  <i className="bi bi-arrow-left me-1"></i>
                  Back to Customer Login
                </Link>
              </div>
            </div>
          </div>

          <p className="text-center text-muted small mt-3">
            OTA Pickleball Court Management System
          </p>
        </div>
      </div>
    </div>
  );
}
