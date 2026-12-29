import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";

export default function CustomerHome() {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  const menuItems = [
    {
      name: "Home",
      icon: "bi-house-door",
      path: "/customer/dashboard",
    },
    {
      name: "Book a Court",
      icon: "bi-calendar-plus",
      path: "/customer/book",
    },
    {
      name: "My Reservations",
      icon: "bi-calendar-check",
      path: "/customer/reservations",
    },
    {
      name: "Alerts",
      icon: "bi-bell",
      path: "/customer/alerts",
    },
    {
      name: "Profile",
      icon: "bi-person",
      path: "/customer/profile",
    },
  ];

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      <div className="d-flex min-vh-100">
        {/* SIDEBAR */}
        {sidebarOpen && (
          <>
            {/* DESKTOP SIDEBAR */}
            <aside
              className="d-none d-lg-flex flex-column bg-dark text-white flex-shrink-0 p-4"
              style={{ width: "260px" }}
            >
              <Sidebar
                user={user}
                menuItems={menuItems}
                handleLogout={handleLogout}
              />
            </aside>

            {/* MOBILE SIDEBAR */}
            <div
              className="d-lg-none position-fixed top-0 start-0 bottom-0 bg-dark text-white p-4 overflow-auto"
              style={{ width: "270px", zIndex: 1050 }}
            >
              <Sidebar
                user={user}
                menuItems={menuItems}
                handleLogout={handleLogout}
                closeSidebar={() => setSidebarOpen(false)}
              />
            </div>

            {/* MOBILE OVERLAY */}
            <div
              className="d-lg-none position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
              style={{ zIndex: 1040 }}
              onClick={() => setSidebarOpen(false)}
            ></div>
          </>
        )}

        {/* MAIN CONTENT */}
        <main className="flex-grow-1 overflow-hidden">
          {/* HEADER */}
          <header className="bg-white border-bottom shadow-sm px-3 px-lg-4 py-3">
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-3">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  aria-label="Toggle sidebar"
                  title="Show or hide sidebar"
                >
                  <i className="bi bi-list fs-5"></i>
                </button>

                <div>
                  <h5 className="fw-bold mb-0">My Dashboard</h5>
                  <small className="text-secondary d-none d-sm-block">
                    Welcome back, {user.name || "Customer"}!
                  </small>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2">
                <Link
                  to="/customer/alerts"
                  className="btn btn-light border"
                  title="Notifications"
                >
                  <i className="bi bi-bell fs-5"></i>
                </Link>

                <div className="dropdown">
                  <button
                    className="btn btn-light border dropdown-toggle"
                    data-bs-toggle="dropdown"
                  >
                    <i className="bi bi-person-circle text-primary me-1"></i>
                    <span className="d-none d-md-inline">
                      {user.name || "Customer"}
                    </span>
                  </button>

                  <ul className="dropdown-menu dropdown-menu-end shadow">
                    <li>
                      <Link to="/customer/profile" className="dropdown-item">
                        <i className="bi bi-person me-2"></i>
                        My Profile
                      </Link>
                    </li>
                    <li>
                      <button
                        className="dropdown-item text-danger"
                        onClick={handleLogout}
                      >
                        <i className="bi bi-box-arrow-right me-2"></i>
                        Logout
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </header>

          <div className="p-3 p-lg-5">
            {/* CUSTOMER WELCOME */}
            <div className="mb-4">
              <h2 className="fw-bold">My Dashboard</h2>
              <p className="text-secondary mb-0">
                Welcome back, {user.name || "Customer"}!
              </p>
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
        </main>
      </div>
    </div>
  );
}

function Sidebar({ user, menuItems, handleLogout, closeSidebar }) {
  const location = useLocation();

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* LOGO */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center gap-2">
          <div className="bg-primary rounded-3 p-2">
            <i className="bi bi-trophy-fill fs-4 text-white"></i>
          </div>
          <div>
            <h5 className="fw-bold mb-0 text-white">OTA</h5>
            <small className="text-white-50">PICKLEBALL</small>
          </div>
        </div>

        {closeSidebar && (
          <button
            className="btn btn-outline-light btn-sm"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        )}
      </div>

      {/* USER PROFILE */}
      <div className="bg-white bg-opacity-10 rounded-3 p-3 mb-4">
        <div className="d-flex align-items-center gap-2">
          <div className="bg-primary rounded-circle p-2">
            <i className="bi bi-person-fill fs-5 text-white"></i>
          </div>
          <div className="overflow-hidden">
            <div className="text-white fw-semibold small text-truncate">
              {user.name || "Customer"}
            </div>
            <small className="text-white-50">Customer</small>
          </div>
        </div>
      </div>

      {/* NAVIGATION */}
      <small className="text-white-50 mb-2">CUSTOMER MENU</small>

      <nav className="nav flex-column gap-1 flex-grow-1">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={closeSidebar}
            className={`nav-link rounded-3 px-3 py-2 ${
              location.pathname === item.path
                ? "bg-primary text-white fw-semibold"
                : "text-white-50"
            }`}
          >
            <i className={`bi ${item.icon} me-3`}></i>
            <small>{item.name}</small>
          </Link>
        ))}
      </nav>

      {/* LOGOUT */}
      <div className="border-top border-secondary pt-3 mt-3">
        <button className="btn btn-outline-light w-100" onClick={handleLogout}>
          <i className="bi bi-box-arrow-left me-2"></i>
          Logout
        </button>
      </div>
    </div>
  );
}
