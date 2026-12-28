import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CustomerHome() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    navigate("/");
  };

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      {/* OVERLAY */}
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
          style={{ zIndex: 1040 }}
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <div className="row g-0 min-vh-100">
        
        {sidebarOpen && (
          <div
            className="bg-dark text-white p-4 position-fixed top-0 start-0 h-100"
            style={{
              width: "260px",
              zIndex: 1050,
              overflowY: "auto",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-5">
              <h4 className="fw-bold mb-0">
                OTA <span className="text-primary">PICKLEBALL</span>
              </h4>

             
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <small className="text-secondary">CUSTOMER MENU</small>

            <nav className="nav flex-column gap-2 mt-3">
              <a
                href="/customer/dashboard"
                className="nav-link text-white bg-primary rounded p-3"
              >
                <i className="bi bi-house-door me-2"></i>
                Home
              </a>

              <a href="/customer/book" className="nav-link text-white p-3">
                <i className="bi bi-calendar-plus me-2"></i>
                Book a Court
              </a>

              <a
                href="/customer/reservations"
                className="nav-link text-white p-3"
              >
                <i className="bi bi-calendar-check me-2"></i>
                My Reservations
              </a>

              <a href="/customer/alerts" className="nav-link text-white p-3">
                <i className="bi bi-bell me-2"></i>
                Alerts
              </a>

              <a href="/customer/profile" className="nav-link text-white p-3">
                <i className="bi bi-person me-2"></i>
                Profile
              </a>
            </nav>

            <hr className="border-secondary my-4" />

            <button
              onClick={handleLogout}
              className="btn btn-outline-light w-100"
            >
              <i className="bi bi-box-arrow-left me-2"></i>
              Logout
            </button>
          </div>
        )}

        {/* MAIN DASHBOARD */}
        <div className="col-12 p-4 p-lg-5">
          {/* DASHBOARD HEADER */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="d-flex align-items-center gap-3">
              {/* CLICKABLE SIDEBAR TOGGLE BUTTON */}
              <button
                type="button"
                className="btn btn-dark"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Toggle sidebar"
                title="Show or hide sidebar"
              >
                <i className="bi bi-list fs-4"></i>
              </button>

              <div>
                <h2 className="fw-bold">My Dashboard</h2>
                <p className="text-secondary mb-0">
                  Welcome back, {user.name || "Customer"}!
                </p>
              </div>
            </div>

            <span className="badge bg-primary p-2">Customer</span>
          </div>

          {/* STATISTICS */}
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm rounded-3">
                <div className="card-body p-4">
                  <i className="bi bi-calendar-event fs-3 text-primary"></i>
                  <h6 className="text-secondary mt-3">Next Booking</h6>
                  <h5 className="fw-bold">No Upcoming Booking</h5>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card border-0 shadow-sm rounded-3">
                <div className="card-body p-4">
                  <i className="bi bi-wallet2 fs-3 text-warning"></i>
                  <h6 className="text-secondary mt-3">Pending Payments</h6>
                  <h5 className="fw-bold">0</h5>
                </div>
              </div>
            </div>
          </div>

          {/* NEXT BOOKING */}
          <div className="card border-0 shadow-sm rounded-3 mb-4">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">Next Booking</h5>

              <p className="text-secondary">
                No upcoming bookings. Book your pickleball court today!
              </p>

              <button
                onClick={() => navigate("/customer/book")}
                className="btn btn-primary btn-lg w-100 fw-semibold"
              >
                <i className="bi bi-plus-circle me-2"></i>
                Book a Court
              </button>
            </div>
          </div>

          {/* COURT AVAILABILITY */}
          <h5 className="fw-bold mb-3">Court Availability</h5>

          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between">
                    <h6 className="fw-bold">Court 1</h6>
                    <span className="badge bg-success">Available</span>
                  </div>
                  <i className="bi bi-dribbble fs-2 text-primary"></i>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between">
                    <h6 className="fw-bold">Court 2</h6>
                    <span className="badge bg-danger">Reserved</span>
                  </div>
                  <i className="bi bi-dribbble fs-2 text-primary"></i>
                </div>
              </div>
            </div>
          </div>

          {/* NOTIFICATIONS */}
          <div className="card border-0 shadow-sm rounded-3">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">
                <i className="bi bi-bell me-2 text-primary"></i>
                Recent Notifications
              </h5>

              <div className="alert alert-info mb-0">
                <i className="bi bi-info-circle me-2"></i>
                Welcome to OTA Pickleball Court! Complete your booking to get
                started.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
