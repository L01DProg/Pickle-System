import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CustomerProfile() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [name, setName] = useState(user.name || "");
  const [email, setEmail] = useState(user.email || "");
  const [phone, setPhone] = useState(user.phone || user.phone_number || "");
  const [address, setAddress] = useState(user.address || "");

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();

    setSuccess("");
    setError("");

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^[0-9+\-\s]{7,15}$/.test(phone.trim())) {
      setError("Please enter a valid contact number.");
      return;
    }

    const updatedUser = {
      ...user,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      phone_number: phone.trim(),
      address: address.trim(),
      profileCompleted: true,
    };

    localStorage.setItem("user", JSON.stringify(updatedUser));

    setEditing(false);
    setSuccess("Your profile has been updated successfully.");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      {/* HEADER */}
      <div className="bg-white border-bottom px-3 px-md-4 py-3">
        <div className="d-flex justify-content-between align-items-center">
          <h4 className="fw-bold mb-0">
            OTA <span className="text-primary">PICKLEBALL</span>
          </h4>

          <button onClick={handleLogout} className="btn btn-outline-dark">
            <i className="bi bi-box-arrow-right me-2"></i>
            Logout
          </button>
        </div>
      </div>

      {/* PROFILE CONTENT */}
      <div className="container py-4">
        <div className="mb-4">
          <h2 className="fw-bold mb-1">My Profile</h2>
          <p className="text-secondary mb-0">
            View and manage your personal information.
          </p>
        </div>

        {/* PROFILE CARD */}
        <div className="card border-0 shadow-sm">
          <div className="card-body p-3 p-md-5">
            {/* PROFILE HEADER */}
            <div className="d-flex align-items-center gap-3 mb-4">
              <div
                className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                style={{
                  width: "75px",
                  height: "75px",
                  fontSize: "30px",
                }}
              >
                <i className="bi bi-person-fill"></i>
              </div>

              <div>
                <h4 className="fw-bold mb-1">{user.name || "Customer"}</h4>

                <span className="badge bg-primary">Customer</span>
              </div>
            </div>

            <hr />

            {/* SUCCESS MESSAGE */}
            {success && (
              <div className="alert alert-success">
                <i className="bi bi-check-circle me-2"></i>
                {success}
              </div>
            )}

            {/* ERROR MESSAGE */}
            {error && (
              <div className="alert alert-danger">
                <i className="bi bi-exclamation-circle me-2"></i>
                {error}
              </div>
            )}

            <form onSubmit={handleSave}>
              <div className="row g-3">
                {/* FULL NAME */}
                <div className="col-12 col-md-6">
                  <label className="form-label fw-semibold">Full Name</label>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter your full name"
                    value={name}
                    disabled={!editing}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                {/* EMAIL */}
                <div className="col-12 col-md-6">
                  <label className="form-label fw-semibold">
                    Email Address
                  </label>

                  <input
                    type="email"
                    className="form-control"
                    placeholder="Enter your email"
                    value={email}
                    disabled={!editing}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                {/* PHONE */}
                <div className="col-12 col-md-6">
                  <label className="form-label fw-semibold">
                    Contact Number
                  </label>

                  <input
                    type="tel"
                    className="form-control"
                    placeholder="Enter your contact number"
                    value={phone}
                    disabled={!editing}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                {/* ADDRESS */}
                <div className="col-12 col-md-6">
                  <label className="form-label fw-semibold">Address</label>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter your address"
                    value={address}
                    disabled={!editing}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>

              <hr className="my-4" />

              {/* ACTION BUTTONS */}
              <div className="d-flex flex-column flex-sm-row gap-2">
                {!editing ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSuccess("");
                      setError("");
                      setEditing(true);
                    }}
                    className="btn btn-primary px-4"
                  >
                    <i className="bi bi-pencil-square me-2"></i>
                    Edit Profile
                  </button>
                ) : (
                  <>
                    <button type="submit" className="btn btn-primary px-4">
                      <i className="bi bi-check-circle me-2"></i>
                      Save Changes
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setName(user.name || "");
                        setEmail(user.email || "");
                        setPhone(user.phone || user.phone_number || "");
                        setAddress(user.address || "");
                        setEditing(false);
                        setError("");
                        setSuccess("");
                      }}
                      className="btn btn-outline-secondary px-4"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </form>
          </div>
        </div>

        <button
          onClick={() => navigate("/customer/dashboard")}
          className="btn btn-outline-secondary w-100 mt-4 mb-4"
        >
          <i className="bi bi-arrow-left me-2"></i>
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
