import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const menuItems = [
  { name: "Home", icon: "bi-house-door", path: "/customer/dashboard" },
  { name: "Book a Court", icon: "bi-calendar-plus", path: "/customer/book" },
  {
    name: "My Reservations",
    icon: "bi-calendar-check",
    path: "/customer/reservations",
  },
  { name: "Alerts", icon: "bi-bell", path: "/customer/alerts" },
  { name: "Profile", icon: "bi-person", path: "/customer/profile" },
];

export default function CustomerAlerts() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const reservations = JSON.parse(localStorage.getItem("reservations") || "[]");
  const payments = JSON.parse(localStorage.getItem("payments") || "[]");

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const customerReservations = reservations.filter(
    (booking) =>
      booking.customer_name === user.name || booking.customer_id === user.id
  );

  const notifications = [];

  customerReservations.forEach((booking) => {
    const payment = payments.find((item) => item.booking_id === booking.id);

    const paymentStatus =
      booking.payment_status || payment?.payment_status || "Pending";

    const bookingStatus = booking.booking_status || "Pending";

    if (paymentStatus === "Pending Verification") {
      notifications.push({
        id: `payment-${booking.id}`,
        title: "Payment Submitted",
        message: `Your payment for ${booking.court_name} has been submitted and is waiting for administrator verification.`,
        date: payment?.submitted_at,
        icon: "bi-hourglass-split",
        color: "warning",
        status: "Pending Verification",
      });
    }

    if (paymentStatus === "Verified" || paymentStatus === "Paid") {
      notifications.push({
        id: `verified-${booking.id}`,
        title: "Payment Verified",
        message: `Your payment for ${booking.court_name} has been successfully verified.`,
        date: payment?.submitted_at,
        icon: "bi-check-circle",
        color: "success",
        status: "Verified",
      });
    }

    if (paymentStatus === "Rejected") {
      notifications.push({
        id: `rejected-${booking.id}`,
        title: "Payment Rejected",
        message: `Your payment for ${booking.court_name} was rejected. Please contact the administrator or submit a new payment.`,
        date: payment?.submitted_at,
        icon: "bi-x-circle",
        color: "danger",
        status: "Rejected",
      });
    }

    if (bookingStatus === "Confirmed") {
      notifications.push({
        id: `confirmed-${booking.id}`,
        title: "Reservation Confirmed",
        message: `Your reservation for ${booking.court_name} on ${booking.reservation_date} at ${booking.time} is confirmed.`,
        date: booking.updated_at || booking.reservation_date,
        icon: "bi-calendar-check",
        color: "success",
        status: "Confirmed",
      });
    }

    if (bookingStatus === "Cancelled") {
      notifications.push({
        id: `cancelled-${booking.id}`,
        title: "Reservation Cancelled",
        message: `Your reservation for ${booking.court_name} has been cancelled.`,
        date: booking.updated_at || booking.reservation_date,
        icon: "bi-calendar-x",
        color: "danger",
        status: "Cancelled",
      });
    }

    if (paymentStatus === "Pending" && bookingStatus === "Pending") {
      notifications.push({
        id: `pending-${booking.id}`,
        title: "Payment Required",
        message: `Your reservation for ${booking.court_name} is waiting for payment. Please submit your downpayment.`,
        date: booking.reservation_date,
        icon: "bi-wallet2",
        color: "warning",
        status: "Payment Required",
      });
    }
  });

  const sortedNotifications = notifications.sort(
    (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
  );

  const formatDate = (date) => {
    if (!date) return "Recently";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleString("en-PH", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="d-flex min-vh-100 bg-light">
      {sidebarOpen && (
        <div
          className="d-lg-none position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
          style={{ zIndex: 1040 }}
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {sidebarOpen && (
        <aside
          className="d-none d-lg-flex flex-column bg-dark text-white flex-shrink-0 p-4"
          style={{ width: "260px", minHeight: "100vh" }}
        >
          <Sidebar
            user={user}
            location={location}
            handleLogout={handleLogout}
          />
        </aside>
      )}

      {sidebarOpen && (
        <aside
          className="d-lg-none position-fixed top-0 start-0 h-100 bg-dark text-white p-4 overflow-auto"
          style={{ width: "270px", zIndex: 1050 }}
        >
          <div className="d-flex justify-content-end mb-3">
            <button
              className="btn btn-outline-light btn-sm"
              onClick={() => setSidebarOpen(false)}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <Sidebar
            user={user}
            location={location}
            handleLogout={handleLogout}
          />
        </aside>
      )}

      <main className="flex-grow-1 overflow-hidden">
        <header className="bg-white border-bottom px-3 px-md-4 py-3">
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-3">
              <button
                className="btn btn-primary"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <i className="bi bi-list fs-5"></i>
              </button>

              <h5 className="fw-bold mb-0">
                OTA <span className="text-primary">PICKLEBALL</span>
              </h5>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Link
                to="/customer/alerts"
                className="btn btn-light position-relative"
              >
                <i className="bi bi-bell fs-5"></i>
                {notifications.length > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {notifications.length}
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
                    {user.name || "Customer"}
                  </span>
                </button>

                <ul className="dropdown-menu dropdown-menu-end shadow">
                  <li>
                    <Link className="dropdown-item" to="/customer/profile">
                      <i className="bi bi-person me-2"></i>
                      My Profile
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/customer/reservations">
                      <i className="bi bi-calendar-check me-2"></i>
                      My Reservations
                    </Link>
                  </li>
                  <li>
                    <hr className="dropdown-divider" />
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

        <div className="container-fluid px-3 px-md-4 py-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
            <div>
              <h2 className="fw-bold mb-1">Alerts</h2>
              <p className="text-secondary mb-0">
                Hello, {user.name || "Customer"}! Here are your latest updates.
              </p>
            </div>

            <span className="badge bg-primary p-2">
              {notifications.length} Notifications
            </span>
          </div>

          {sortedNotifications.length === 0 ? (
            <div className="card border-0 shadow-sm">
              <div className="card-body text-center py-5">
                <i className="bi bi-bell-slash display-3 text-secondary"></i>

                <h5 className="fw-bold mt-3">No Notifications Yet</h5>

                <p className="text-secondary">
                  Your booking and payment updates will appear here.
                </p>

                <button
                  onClick={() => navigate("/customer/book")}
                  className="btn btn-primary"
                >
                  Book a Court
                </button>
              </div>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {sortedNotifications.map((notification) => (
                <div className="card border-0 shadow-sm" key={notification.id}>
                  <div className="card-body p-3 p-md-4">
                    <div className="d-flex align-items-start gap-3">
                      <div
                        className={`rounded-circle bg-${notification.color} bg-opacity-10 text-${notification.color} d-flex align-items-center justify-content-center flex-shrink-0`}
                        style={{
                          width: "48px",
                          height: "48px",
                        }}
                      >
                        <i className={`bi ${notification.icon} fs-4`}></i>
                      </div>

                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between flex-wrap gap-2">
                          <h6 className="fw-bold mb-1">{notification.title}</h6>

                          <span
                            className={`badge bg-${notification.color} ${
                              notification.color === "warning"
                                ? "text-dark"
                                : ""
                            }`}
                          >
                            {notification.status}
                          </span>
                        </div>

                        <p className="text-secondary mb-2">
                          {notification.message}
                        </p>

                        <small className="text-secondary">
                          <i className="bi bi-clock me-1"></i>
                          {formatDate(notification.date)}
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => navigate("/customer/dashboard")}
            className="btn btn-outline-secondary w-100 mt-4 mb-4"
          >
            <i className="bi bi-arrow-left me-2"></i>
            Back to Dashboard
          </button>
        </div>
      </main>
    </div>
  );
}

function Sidebar({ user, location, handleLogout }) {
  return (
    <>
      <div className="d-flex align-items-center gap-2 mb-4">
        <i className="bi bi-trophy-fill text-primary fs-2"></i>
        <div>
          <h5 className="fw-bold mb-0">
            OTA <span className="text-primary">PICKLEBALL</span>
          </h5>
          <small className="text-secondary">Court Management</small>
        </div>
      </div>

      <div className="border-bottom border-secondary pb-4 mb-4">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-circle bg-primary d-flex align-items-center justify-content-center"
            style={{ width: "45px", height: "45px" }}
          >
            <i className="bi bi-person-fill fs-4"></i>
          </div>

          <div className="overflow-hidden">
            <div className="fw-semibold text-truncate">
              {user.name || "Customer"}
            </div>
            <small className="text-secondary">Customer Account</small>
          </div>
        </div>
      </div>

      <nav className="nav flex-column gap-2 flex-grow-1">
        {menuItems.map((item) => {
          const active = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link d-flex align-items-center gap-3 rounded py-2 px-3 ${
                active ? "bg-primary text-white" : "text-white-50"
              }`}
            >
              <i className={`bi ${item.icon} fs-5`}></i>
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-top border-secondary pt-3 mt-4">
        <button
          onClick={handleLogout}
          className="btn btn-outline-light w-100 text-start"
        >
          <i className="bi bi-box-arrow-right me-2"></i>
          Logout
        </button>
      </div>
    </>
  );
}
