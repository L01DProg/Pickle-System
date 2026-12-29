import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", icon: "bi-speedometer2", path: "/admin" },
  {
    name: "Reservations",
    icon: "bi-calendar-check",
    path: "/admin/reservations",
  },
  { name: "Calendar", icon: "bi-calendar3", path: "/admin/calendar" },
  {
    name: "Court Availability",
    icon: "bi-grid-3x3",
    path: "/admin/courts",
  },
  {
    name: "Create Reservation",
    icon: "bi-plus-circle",
    path: "/admin/create-reservation",
  },
  { name: "Payments", icon: "bi-credit-card", path: "/admin/payments" },
  { name: "Customers", icon: "bi-people", path: "/admin/customers" },
  {
    name: "Cancellations",
    icon: "bi-x-circle",
    path: "/admin/cancellations",
  },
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
  {
    name: "Notifications",
    icon: "bi-bell",
    path: "/admin/notifications",
  },
  { name: "Settings", icon: "bi-gear", path: "/admin/settings" },
  { name: "Staff", icon: "bi-person-badge", path: "/admin/staff" },
];

const formatDate = (date) => {
  if (!date) return "Recently";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function AdminNotifications() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [reservations, setReservations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [filter, setFilter] = useState("All");

  const [readNotifications, setReadNotifications] = useState(() => {
    return JSON.parse(localStorage.getItem("adminReadNotifications") || "[]");
  });

  const loadNotifications = () => {
    const savedReservations = JSON.parse(
      localStorage.getItem("reservations") || "[]"
    );

    const savedPayments = JSON.parse(localStorage.getItem("payments") || "[]");

    setReservations(Array.isArray(savedReservations) ? savedReservations : []);

    setPayments(Array.isArray(savedPayments) ? savedPayments : []);
  };

  useEffect(() => {
    loadNotifications();

    const handleStorage = () => loadNotifications();

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  const notifications = useMemo(() => {
    const items = [];

    reservations.forEach((booking) => {
      const payment = payments.find(
        (item) => String(item.booking_id) === String(booking.id)
      );

      const bookingStatus = String(
        booking.booking_status || "Pending"
      ).toLowerCase();

      const paymentStatus = String(
        booking.payment_status || payment?.payment_status || "Pending"
      ).toLowerCase();

      if (bookingStatus === "pending") {
        items.push({
          id: `reservation-${booking.id}`,
          title: "New Reservation",
          message: `${
            booking.customer_name || "A customer"
          } has a pending reservation for ${
            booking.court_name || "a court"
          } on ${booking.reservation_date || "an unspecified date"} at ${
            booking.time || booking.start_time || "an unspecified time"
          }.`,
          date: booking.created_at || booking.reservation_date,
          icon: "bi-calendar-plus",
          color: "primary",
          category: "Reservation",
          status: "Pending",
          action: "/admin/reservations",
          actionLabel: "View Reservation",
        });
      }

      if (
        paymentStatus === "pending" ||
        paymentStatus === "pending verification"
      ) {
        items.push({
          id: `payment-${booking.id}`,
          title: "Payment Verification Required",
          message: `${
            booking.customer_name || "A customer"
          } submitted a payment for ${
            booking.court_name || "a court"
          }. Please review the payment.`,
          date: payment?.submitted_at || booking.created_at,
          icon: "bi-credit-card",
          color: "warning",
          category: "Payment",
          status: "Needs Review",
          action: "/admin/payments",
          actionLabel: "Review Payment",
        });
      }

      if (paymentStatus === "verified" || paymentStatus === "paid") {
        items.push({
          id: `verified-${booking.id}`,
          title: "Payment Verified",
          message: `The payment for ${
            booking.customer_name || "a customer"
          }'s reservation at ${
            booking.court_name || "a court"
          } has been verified.`,
          date: payment?.verified_at || payment?.submitted_at,
          icon: "bi-check-circle",
          color: "success",
          category: "Payment",
          status: "Verified",
          action: "/admin/payments",
          actionLabel: "View Payments",
        });
      }

      if (paymentStatus === "rejected") {
        items.push({
          id: `rejected-${booking.id}`,
          title: "Payment Rejected",
          message: `The payment submitted by ${
            booking.customer_name || "a customer"
          } for ${booking.court_name || "a court"} was rejected.`,
          date: payment?.updated_at || payment?.submitted_at,
          icon: "bi-x-circle",
          color: "danger",
          category: "Payment",
          status: "Rejected",
          action: "/admin/payments",
          actionLabel: "View Payments",
        });
      }

      if (bookingStatus === "confirmed") {
        items.push({
          id: `confirmed-${booking.id}`,
          title: "Reservation Confirmed",
          message: `The reservation of ${
            booking.customer_name || "a customer"
          } for ${booking.court_name || "a court"} has been confirmed.`,
          date: booking.updated_at || booking.reservation_date,
          icon: "bi-calendar-check",
          color: "success",
          category: "Reservation",
          status: "Confirmed",
          action: "/admin/reservations",
          actionLabel: "View Reservation",
        });
      }

      if (bookingStatus === "cancelled" || bookingStatus === "canceled") {
        items.push({
          id: `cancelled-${booking.id}`,
          title: "Reservation Cancelled",
          message: `The reservation of ${
            booking.customer_name || "a customer"
          } for ${booking.court_name || "a court"} has been cancelled.`,
          date: booking.updated_at || booking.reservation_date,
          icon: "bi-calendar-x",
          color: "danger",
          category: "Reservation",
          status: "Cancelled",
          action: "/admin/cancellations",
          actionLabel: "View Cancellation",
        });
      }
    });

    return items.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  }, [reservations, payments]);

  const unreadCount = notifications.filter(
    (item) => !readNotifications.includes(item.id)
  ).length;

  const filteredNotifications =
    filter === "All"
      ? notifications
      : filter === "Unread"
      ? notifications.filter((item) => !readNotifications.includes(item.id))
      : notifications.filter((item) => item.category === filter);

  const markAsRead = (id) => {
    const updated = [...new Set([...readNotifications, id])];

    setReadNotifications(updated);
    localStorage.setItem("adminReadNotifications", JSON.stringify(updated));
  };

  const markAllAsRead = () => {
    const allIds = notifications.map((item) => item.id);

    setReadNotifications(allIds);
    localStorage.setItem("adminReadNotifications", JSON.stringify(allIds));
  };

  const clearReadNotifications = () => {
    const unread = notifications
      .filter((item) => !readNotifications.includes(item.id))
      .map((item) => item.id);

    setReadNotifications(unread);
    localStorage.setItem("adminReadNotifications", JSON.stringify(unread));
  };

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      <div className="d-flex min-vh-100">
        {sidebarOpen && (
          <>
            <aside
              className="d-none d-lg-flex flex-column bg-dark text-white flex-shrink-0 p-3"
              style={{ width: "260px" }}
            >
              <Sidebar user={user} menuItems={menuItems} logout={logout} />
            </aside>

            <div
              className="d-lg-none position-fixed top-0 start-0 bottom-0 bg-dark text-white p-3 overflow-auto"
              style={{ width: "270px", zIndex: 1050 }}
            >
              <Sidebar
                user={user}
                menuItems={menuItems}
                logout={logout}
                closeSidebar={() => setSidebarOpen(false)}
              />
            </div>

            <div
              className="d-lg-none position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
              style={{ zIndex: 1040 }}
              onClick={() => setSidebarOpen(false)}
            ></div>
          </>
        )}

        <main className="flex-grow-1 overflow-hidden">
          <header className="bg-white border-bottom shadow-sm px-3 px-lg-4 py-3">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
              <div className="d-flex align-items-center gap-3">
                <button
                  className="btn btn-primary"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                  <i className="bi bi-list fs-5"></i>
                </button>

                <div>
                  <h5 className="fw-bold mb-0">Notifications</h5>
                  <small className="text-secondary d-none d-sm-block">
                    Stay updated with reservations and payments
                  </small>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2">
                <Link
                  to="/admin/notifications"
                  className="btn btn-light border position-relative"
                  title="Notifications"
                >
                  <i className="bi bi-bell fs-5"></i>

                  {unreadCount > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                      {unreadCount}
                    </span>
                  )}
                </Link>

                <div className="dropdown">
                  <button
                    className="btn btn-light border dropdown-toggle"
                    data-bs-toggle="dropdown"
                  >
                    <i className="bi bi-person-circle text-primary me-1"></i>
                    <span className="d-none d-md-inline">
                      {user.name || "Administrator"}
                    </span>
                  </button>

                  <ul className="dropdown-menu dropdown-menu-end shadow">
                    <li>
                      <Link to="/admin/profile" className="dropdown-item">
                        <i className="bi bi-person me-2"></i>
                        My Profile
                      </Link>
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
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
              <div>
                <h4 className="fw-bold mb-1">All Notifications</h4>
                <p className="text-muted mb-0">
                  Manage updates from your court booking system.
                </p>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0}
                >
                  <i className="bi bi-check2-all me-2"></i>
                  Mark All as Read
                </button>

                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={clearReadNotifications}
                  disabled={readNotifications.length === 0}
                >
                  <i className="bi bi-trash me-2"></i>
                  Clear Read
                </button>
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-12 col-sm-4">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <small className="text-muted">
                          Total Notifications
                        </small>
                        <h3 className="fw-bold mb-0">{notifications.length}</h3>
                      </div>

                      <div className="bg-primary-subtle text-primary rounded-3 p-3">
                        <i className="bi bi-bell fs-4"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12 col-sm-4">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <small className="text-muted">
                          Unread Notifications
                        </small>
                        <h3 className="fw-bold text-danger mb-0">
                          {unreadCount}
                        </h3>
                      </div>

                      <div className="bg-danger-subtle text-danger rounded-3 p-3">
                        <i className="bi bi-envelope-exclamation fs-4"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12 col-sm-4">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <small className="text-muted">Payment Reviews</small>
                        <h3 className="fw-bold text-warning mb-0">
                          {
                            notifications.filter(
                              (item) =>
                                item.category === "Payment" &&
                                item.status === "Needs Review"
                            ).length
                          }
                        </h3>
                      </div>

                      <div className="bg-warning-subtle text-warning rounded-3 p-3">
                        <i className="bi bi-credit-card fs-4"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-body p-3 p-md-4">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                  <h5 className="fw-bold mb-0">Notification Activity</h5>

                  <button
                    className="btn btn-light border btn-sm"
                    onClick={loadNotifications}
                  >
                    <i className="bi bi-arrow-clockwise me-2"></i>
                    Refresh
                  </button>
                </div>

                <div className="d-flex flex-wrap gap-2 mb-4">
                  {["All", "Unread", "Reservation", "Payment"].map((item) => (
                    <button
                      key={item}
                      className={`btn btn-sm ${
                        filter === item
                          ? "btn-primary"
                          : "btn-outline-secondary"
                      }`}
                      onClick={() => setFilter(item)}
                    >
                      {item}
                      {item === "Unread" && ` (${unreadCount})`}
                    </button>
                  ))}
                </div>

                {filteredNotifications.length === 0 ? (
                  <div className="text-center py-5">
                    <i className="bi bi-bell-slash display-3 text-secondary"></i>

                    <h5 className="fw-bold mt-3">No Notifications Found</h5>

                    <p className="text-muted mb-0">
                      There are no notifications in this category.
                    </p>
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {filteredNotifications.map((notification) => {
                      const isRead = readNotifications.includes(
                        notification.id
                      );

                      return (
                        <div
                          key={notification.id}
                          className={`border rounded-3 p-3 ${
                            isRead ? "bg-white" : "bg-primary bg-opacity-10"
                          }`}
                        >
                          <div className="d-flex align-items-start gap-3">
                            <div
                              className={`bg-${notification.color}-subtle text-${notification.color} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0`}
                              style={{
                                width: "48px",
                                height: "48px",
                              }}
                            >
                              <i className={`bi ${notification.icon} fs-4`}></i>
                            </div>

                            <div className="flex-grow-1 min-width-0">
                              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                                <div>
                                  <div className="d-flex align-items-center gap-2 flex-wrap">
                                    <h6 className="fw-bold mb-1">
                                      {notification.title}
                                    </h6>

                                    {!isRead && (
                                      <span className="badge bg-primary">
                                        New
                                      </span>
                                    )}
                                  </div>

                                  <p className="text-secondary small mb-2">
                                    {notification.message}
                                  </p>
                                </div>

                                <span
                                  className={`badge bg-${notification.color}-subtle text-${notification.color}`}
                                >
                                  {notification.status}
                                </span>
                              </div>

                              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                                <small className="text-muted">
                                  <i className="bi bi-clock me-1"></i>
                                  {formatDate(notification.date)}
                                </small>

                                <div className="d-flex gap-2 flex-wrap">
                                  <button
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={() => markAsRead(notification.id)}
                                    disabled={isRead}
                                  >
                                    <i className="bi bi-check2 me-1"></i>
                                    {isRead ? "Read" : "Mark as Read"}
                                  </button>

                                  <button
                                    className="btn btn-sm btn-primary"
                                    onClick={() => {
                                      markAsRead(notification.id);
                                      navigate(notification.action);
                                    }}
                                  >
                                    {notification.actionLabel}
                                    <i className="bi bi-arrow-right ms-2"></i>
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="text-center text-muted small mt-4">
              © {new Date().getFullYear()} OTA Pickleball Court Management
              System
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function Sidebar({ user, menuItems, logout, closeSidebar }) {
  return (
    <div className="d-flex flex-column min-vh-100">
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
          >
            <i className="bi bi-x-lg"></i>
          </button>
        )}
      </div>

      <div className="bg-white bg-opacity-10 rounded-3 p-3 mb-4">
        <div className="d-flex align-items-center gap-2">
          <div className="bg-primary rounded-circle p-2">
            <i className="bi bi-person-fill fs-5 text-white"></i>
          </div>

          <div className="overflow-hidden">
            <div className="text-white fw-semibold small text-truncate">
              {user.name || "Administrator"}
            </div>

            <small className="text-white-50">Administrator</small>
          </div>
        </div>
      </div>

      <nav className="nav flex-column gap-1 flex-grow-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/admin"}
            onClick={closeSidebar}
            className={({ isActive }) =>
              `nav-link rounded-3 px-3 py-2 ${
                isActive ? "bg-primary text-white fw-semibold" : "text-white-50"
              }`
            }
          >
            <i className={`bi ${item.icon} me-3`}></i>
            <small>{item.name}</small>
          </NavLink>
        ))}
      </nav>

      <div className="border-top border-secondary pt-3 mt-3">
        <button className="btn btn-outline-light w-100" onClick={logout}>
          <i className="bi bi-box-arrow-left me-2"></i>
          Logout
        </button>
      </div>
    </div>
  );
}
