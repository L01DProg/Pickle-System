import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function MyProfile() {
  const navigate = useNavigate();

  const loggedUser = JSON.parse(localStorage.getItem("user") || "null");

  const [name, setName] = useState(loggedUser?.name || "");
  const [phone, setPhone] = useState(loggedUser?.phone || "");
  const [email, setEmail] = useState(loggedUser?.email || "");
  const [error, setError] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !phone.trim() || !email.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!/^[0-9+\-\s]{7,15}$/.test(phone.trim())) {
      setError("Please enter a valid contact number.");
      return;
    }

    const updatedUser = {
      ...loggedUser,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      profileCompleted: true,
    };

    // Save customer profile
    localStorage.setItem("user", JSON.stringify(updatedUser));

    // Navigate to customer home
    navigate("/customer/dashboard", { replace: true });
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");

    navigate("/");
  };

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      <div className="row g-0 min-vh-100">
        {/* SIDEBAR */}
        <div className="col-md-3 col-lg-2 bg-dark text-white p-4">
          <h4 className="fw-bold mb-5">
            OTA <span className="text-primary">PICKLEBALL</span>
          </h4>

          <small className="text-secondary">CUSTOMER MENU</small>

          <nav className="nav flex-column gap-2 mt-3">
            <a
              href="/customer/dashboard"
              className="nav-link text-white p-3 rounded"
            >
              <i className="bi bi-house-door me-2"></i>
              Dashboard
            </a>

            <a
              href="/customer/profile"
              className="nav-link text-white bg-primary rounded p-3"
            >
              <i className="bi bi-person me-2"></i>
              My Profile
            </a>
          </nav>

          <hr className="border-secondary my-4" />

          <small className="text-secondary">OTHER PORTALS</small>

          <nav className="nav flex-column gap-2 mt-3">
            <a href="/login" className="nav-link text-white p-3">
              <i className="bi bi-person-badge me-2"></i>
              Staff Login
            </a>

            <a href="/login" className="nav-link text-white p-3">
              <i className="bi bi-shield-lock me-2"></i>
              Admin Login
            </a>
          </nav>

          <button
            onClick={handleLogout}
            className="btn btn-outline-light w-100 mt-5"
          >
            <i className="bi bi-box-arrow-left me-2"></i>
            Logout
          </button>
        </div>

        {/* MAIN CONTENT */}
        <div className="col-md-9 col-lg-10 p-4 p-lg-5">
          <div className="mb-4">
            <h2 className="fw-bold">My Profile</h2>

            <p className="text-secondary">
              Complete your personal information to continue.
            </p>
          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4 p-lg-5">
              <div className="mb-4">
                <span className="badge bg-primary px-3 py-2">Customer</span>

                <h5 className="fw-bold mt-3">Personal Information</h5>

                <p className="text-secondary small">
                  Please provide your correct information.
                </p>
              </div>

              {error && (
                <div className="alert alert-danger">
                  <i className="bi bi-exclamation-circle me-2"></i>
                  {error}
                </div>
              )}

              <form onSubmit={handleSave}>
                {/* FULL NAME */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">Full Name</label>

                  <input
                    type="text"
                    className="form-control form-control-lg"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                {/* CONTACT NUMBER */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Contact Number
                  </label>

                  <input
                    type="tel"
                    className="form-control form-control-lg"
                    placeholder="Enter your contact number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                {/* EMAIL ADDRESS */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    Email Address
                  </label>

                  <input
                    type="email"
                    className="form-control form-control-lg"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                {/* SAVE BUTTON */}
                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 fw-semibold"
                >
                  <i className="bi bi-check-circle me-2"></i>
                  Save Changes
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
