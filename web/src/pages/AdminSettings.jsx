import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", icon: "bi-speedometer2", path: "/admin" },
  {
    name: "Reservations",
    icon: "bi-calendar-check",
    path: "/admin/reservations",
  },
  { name: "Calendar", icon: "bi-calendar3", path: "/admin/calendar" },
  { name: "Court Availability", icon: "bi-grid-3x3", path: "/admin/courts" },
  {
    name: "Create Reservation",
    icon: "bi-plus-circle",
    path: "/admin/create-reservation",
  },
  { name: "Payments", icon: "bi-credit-card", path: "/admin/payments" },
  { name: "Customers", icon: "bi-people", path: "/admin/customers" },
  { name: "Cancellations", icon: "bi-x-circle", path: "/admin/cancellations" },
  {
    name: "Booking Reports",
    icon: "bi-file-earmark-bar-graph",
    path: "/admin/booking-reports",
  },
  {
    name: "Income Reports",
    icon: "bi-cash-stack",
    path: "/admin/income-reports",
  },
  { name: "Notifications", icon: "bi-bell", path: "/admin/notifications" },
  { name: "Settings", icon: "bi-gear", path: "/admin/settings" },
  { name: "Staff", icon: "bi-person-badge", path: "/admin/staff" },
];

const defaultSettings = {
  venueName: "OTA Pickleball",
  email: "otapickleball@gmail.com",
  phone: "",
  address: "",
  openingTime: "07:00",
  closingTime: "22:00",
  bookingAdvanceDays: "7",
  downpaymentPercentage: "50",
  cancellationHours: "24",
  emailNotifications: true,
  reservationNotifications: true,
  paymentNotifications: true,
  maintenanceMode: false,
};

function Sidebar({ user, logout, closeSidebar }) {
  return (
    <>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div className="d-flex align-items-center gap-2">
          <div className="bg-primary rounded-3 p-2">
            <i className="bi bi-trophy-fill text-white fs-4"></i>
          </div>
          <div>
            <h5 className="fw-bold mb-0 text-white">OTA</h5>
            <small className="text-white-50">PICKLEBALL</small>
          </div>
        </div>

        <button
          className="btn btn-sm btn-outline-light d-lg-none"
          onClick={closeSidebar}
        >
          <i className="bi bi-x-lg"></i>
        </button>
      </div>

      <div className="bg-white bg-opacity-10 rounded-3 p-3 mb-4">
        <div className="d-flex align-items-center gap-2">
          <div
            className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
            style={{ width: 40, height: 40 }}
          >
            <i className="bi bi-person-fill fs-5"></i>
          </div>
          <div className="overflow-hidden">
            <div className="fw-semibold text-white text-truncate">
              {user?.name || "Administrator"}
            </div>
            <small className="text-white-50">Administrator</small>
          </div>
        </div>
      </div>

      <small className="text-uppercase text-white-50 fw-semibold mb-2">
        Main Menu
      </small>

      <nav className="nav flex-column gap-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/admin"}
            onClick={closeSidebar}
            className={({ isActive }) =>
              `nav-link d-flex align-items-center gap-3 rounded-3 py-2 px-3 ${
                isActive ? "bg-primary text-white fw-semibold" : "text-white-50"
              }`
            }
          >
            <i className={`bi ${item.icon} fs-5`}></i>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-4">
        <button
          onClick={logout}
          className="btn btn-outline-light w-100 d-flex align-items-center gap-2 justify-content-center"
        >
          <i className="bi bi-box-arrow-right"></i>
          Logout
        </button>
      </div>
    </>
  );
}

export default function AdminSettings() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const storedSettings = localStorage.getItem("adminSettings");

    if (storedSettings) {
      try {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(storedSettings),
        });
      } catch {
        setSettings(defaultSettings);
      }
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();

    if (
      !settings.venueName.trim() ||
      !settings.email.trim() ||
      !settings.openingTime ||
      !settings.closingTime
    ) {
      alert("Please complete the required settings.");
      return;
    }

    if (settings.openingTime >= settings.closingTime) {
      alert("Closing time must be later than opening time.");
      return;
    }

    localStorage.setItem("adminSettings", JSON.stringify(settings));
    setSaved(true);
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all settings?")) {
      setSettings(defaultSettings);
      localStorage.setItem("adminSettings", JSON.stringify(defaultSettings));
      setSaved(true);
    }
  };

  const pendingReservations = JSON.parse(
    localStorage.getItem("reservations") || "[]"
  ).filter((reservation) =>
    ["pending", "Pending"].includes(reservation.status)
  ).length;

  const pendingPayments = JSON.parse(
    localStorage.getItem("payments") || "[]"
  ).filter((payment) =>
    ["pending", "Pending", "For Verification"].includes(payment.status)
  ).length;

  const notificationCount = pendingReservations + pendingPayments;

  return (
    <div className="d-flex min-vh-100 bg-light">
      {sidebarOpen && (
        <div
          className="d-lg-none position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
          style={{ zIndex: 1040 }}
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <aside
        className="d-none d-lg-flex flex-column bg-dark text-white flex-shrink-0 p-3"
        style={{ width: "260px", minHeight: "100vh" }}
      >
        <Sidebar
          user={user}
          logout={logout}
          closeSidebar={() => setSidebarOpen(false)}
        />
      </aside>

      {sidebarOpen && (
        <aside
          className="d-flex d-lg-none flex-column bg-dark text-white position-fixed top-0 start-0 h-100 p-3"
          style={{
            width: "270px",
            zIndex: 1050,
            overflowY: "auto",
          }}
        >
          <Sidebar
            user={user}
            logout={logout}
            closeSidebar={() => setSidebarOpen(false)}
          />
        </aside>
      )}

      <main className="flex-grow-1 overflow-hidden">
        <header className="bg-white border-bottom px-3 px-md-4 py-3">
          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-3">
              <button
                className="btn btn-primary"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <i className="bi bi-list fs-5"></i>
              </button>

              <div>
                <h5 className="fw-bold mb-0">Settings</h5>
                <small className="text-muted">
                  Manage your pickleball court system
                </small>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Link
                to="/admin/notifications"
                className="btn btn-light position-relative"
              >
                <i className="bi bi-bell fs-5"></i>
                {notificationCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {notificationCount}
                  </span>
                )}
              </Link>

              <div className="dropdown">
                <button
                  className="btn btn-light dropdown-toggle d-flex align-items-center gap-2"
                  data-bs-toggle="dropdown"
                >
                  <i className="bi bi-person-circle fs-5"></i>
                  <span className="d-none d-md-inline">
                    {user?.name || "Admin"}
                  </span>
                </button>

                <ul className="dropdown-menu dropdown-menu-end shadow">
                  <li>
                    <Link className="dropdown-item" to="/admin/profile">
                      <i className="bi bi-person me-2"></i>
                      My Profile
                    </Link>
                  </li>
                  <li>
                    <hr className="dropdown-divider" />
                  </li>
                  <li>
                    <button
                      className="dropdown-item text-danger"
                      onClick={logout}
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

        <div className="p-3 p-md-4">
          <div className="mb-4">
            <h4 className="fw-bold mb-1">System Settings</h4>
            <p className="text-muted mb-0">
              Configure venue information, booking rules, and notifications.
            </p>
          </div>

          {saved && (
            <div className="alert alert-success alert-dismissible fade show">
              <i className="bi bi-check-circle-fill me-2"></i>
              Settings saved successfully.
              <button
                type="button"
                className="btn-close"
                onClick={() => setSaved(false)}
              ></button>
            </div>
          )}

          <form onSubmit={handleSave}>
            <div className="row g-4">
              <div className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white py-3">
                    <h6 className="fw-bold mb-0">
                      <i className="bi bi-building text-primary me-2"></i>
                      Venue Information
                    </h6>
                  </div>

                  <div className="card-body p-4">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">
                          Venue Name *
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="venueName"
                          value={settings.venueName}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label fw-semibold">
                          Contact Email *
                        </label>
                        <input
                          type="email"
                          className="form-control"
                          name="email"
                          value={settings.email}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label fw-semibold">
                          Contact Number
                        </label>
                        <input
                          type="tel"
                          className="form-control"
                          name="phone"
                          value={settings.phone}
                          onChange={handleChange}
                          placeholder="Enter contact number"
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label fw-semibold">
                          Venue Address
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="address"
                          value={settings.address}
                          onChange={handleChange}
                          placeholder="Enter venue address"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white py-3">
                    <h6 className="fw-bold mb-0">
                      <i className="bi bi-clock text-primary me-2"></i>
                      Operating Hours
                    </h6>
                  </div>

                  <div className="card-body p-4">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">
                          Opening Time
                        </label>
                        <input
                          type="time"
                          className="form-control"
                          name="openingTime"
                          value={settings.openingTime}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label fw-semibold">
                          Closing Time
                        </label>
                        <input
                          type="time"
                          className="form-control"
                          name="closingTime"
                          value={settings.closingTime}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                    <small className="text-muted d-block mt-3">
                      These are the configured operating hours for the venue.
                    </small>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white py-3">
                    <h6 className="fw-bold mb-0">
                      <i className="bi bi-calendar-check text-primary me-2"></i>
                      Booking Configuration
                    </h6>
                  </div>

                  <div className="card-body p-4">
                    <div className="row g-3">
                      <div className="col-md-4">
                        <label className="form-label fw-semibold">
                          Advance Booking (Days)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="365"
                          className="form-control"
                          name="bookingAdvanceDays"
                          value={settings.bookingAdvanceDays}
                          onChange={handleChange}
                        />
                        <small className="text-muted">
                          How many days ahead customers can book.
                        </small>
                      </div>

                      <div className="col-md-4">
                        <label className="form-label fw-semibold">
                          Downpayment (%)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          className="form-control"
                          name="downpaymentPercentage"
                          value={settings.downpaymentPercentage}
                          onChange={handleChange}
                        />
                        <small className="text-muted">
                          Required reservation downpayment.
                        </small>
                      </div>

                      <div className="col-md-4">
                        <label className="form-label fw-semibold">
                          Cancellation Cutoff (Hours)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="168"
                          className="form-control"
                          name="cancellationHours"
                          value={settings.cancellationHours}
                          onChange={handleChange}
                        />
                        <small className="text-muted">
                          Minimum hours before a reservation can be cancelled.
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white py-3">
                    <h6 className="fw-bold mb-0">
                      <i className="bi bi-bell text-primary me-2"></i>
                      Notification Preferences
                    </h6>
                  </div>

                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-center border-bottom py-3 gap-3">
                      <div>
                        <div className="fw-semibold">Email Notifications</div>
                        <small className="text-muted">
                          Enable email notification preferences.
                        </small>
                      </div>
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          name="emailNotifications"
                          checked={settings.emailNotifications}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center border-bottom py-3 gap-3">
                      <div>
                        <div className="fw-semibold">Reservation Updates</div>
                        <small className="text-muted">
                          Receive notifications about new reservations.
                        </small>
                      </div>
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          name="reservationNotifications"
                          checked={settings.reservationNotifications}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center py-3 gap-3">
                      <div>
                        <div className="fw-semibold">Payment Updates</div>
                        <small className="text-muted">
                          Receive notifications about payment submissions and
                          verification.
                        </small>
                      </div>
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          name="paymentNotifications"
                          checked={settings.paymentNotifications}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white py-3">
                    <h6 className="fw-bold mb-0">
                      <i className="bi bi-shield-lock text-primary me-2"></i>
                      System Preferences
                    </h6>
                  </div>

                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-center gap-3">
                      <div>
                        <div className="fw-semibold">Maintenance Mode</div>
                        <small className="text-muted">
                          Save a maintenance-mode preference for the system.
                          This does not automatically block customer access.
                        </small>
                      </div>

                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          name="maintenanceMode"
                          checked={settings.maintenanceMode}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="d-flex flex-column flex-sm-row justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary px-4"
                    onClick={handleReset}
                  >
                    <i className="bi bi-arrow-counterclockwise me-2"></i>
                    Reset Settings
                  </button>

                  <button type="submit" className="btn btn-primary px-4">
                    <i className="bi bi-check-circle me-2"></i>
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
