import { useState } from "react";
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

const summaryCards = [
  {
    title: "Total Reservations",
    value: "128",
    change: "+12% from last month",
    icon: "bi-calendar-check",
    color: "primary",
  },
  {
    title: "Today's Reservations",
    value: "18",
    change: "Scheduled today",
    icon: "bi-calendar-event",
    color: "success",
  },
  {
    title: "Available Courts",
    value: "4",
    change: "Ready for booking",
    icon: "bi-grid-3x3",
    color: "info",
  },
  {
    title: "Pending Payments",
    value: "₱4,500",
    change: "Awaiting verification",
    icon: "bi-clock-history",
    color: "warning",
  },
  {
    title: "Total Customers",
    value: "86",
    change: "Registered customers",
    icon: "bi-people",
    color: "secondary",
  },
  {
    title: "Monthly Income",
    value: "₱42,800",
    change: "+8.5% from last month",
    icon: "bi-cash-stack",
    color: "success",
  },
];

const reservations = [
  {
    id: "OTA-1001",
    customer: "Juan Dela Cruz",
    court: "Court 1",
    date: "2026-12-29",
    time: "08:00 AM - 09:00 AM",
    amount: 300,
    payment: "Verified",
    status: "Confirmed",
  },
  {
    id: "OTA-1002",
    customer: "Maria Santos",
    court: "Court 2",
    date: "2026-12-29",
    time: "09:00 AM - 10:00 AM",
    amount: 300,
    payment: "Pending",
    status: "Pending",
  },
  {
    id: "OTA-1003",
    customer: "Pedro Reyes",
    court: "Court 3",
    date: "2026-12-29",
    time: "10:00 AM - 11:00 AM",
    amount: 600,
    payment: "Verified",
    status: "Confirmed",
  },
  {
    id: "OTA-1004",
    customer: "Ana Garcia",
    court: "Court 1",
    date: "2026-12-29",
    time: "01:00 PM - 02:00 PM",
    amount: 300,
    payment: "Pending",
    status: "Pending",
  },
  {
    id: "OTA-1005",
    customer: "Mark Villanueva",
    court: "Court 2",
    date: "2026-12-30",
    time: "03:00 PM - 04:00 PM",
    amount: 300,
    payment: "Verified",
    status: "Confirmed",
  },
];

const payments = [
  {
    id: "PAY-001",
    customer: "Juan Dela Cruz",
    reference: "GC-829102",
    amount: 150,
    date: "Dec 29, 2026",
    status: "Verified",
  },
  {
    id: "PAY-002",
    customer: "Maria Santos",
    reference: "GC-829103",
    amount: 150,
    date: "Dec 29, 2026",
    status: "Pending",
  },
  {
    id: "PAY-003",
    customer: "Pedro Reyes",
    reference: "GC-829104",
    amount: 300,
    date: "Dec 29, 2026",
    status: "Verified",
  },
];

const schedule = [
  {
    time: "07:00 AM",
    court: "Court 1",
    customer: "Juan Dela Cruz",
    status: "Confirmed",
  },
  {
    time: "08:00 AM",
    court: "Court 2",
    customer: "Maria Santos",
    status: "Pending",
  },
  {
    time: "09:00 AM",
    court: "Court 3",
    customer: "Pedro Reyes",
    status: "Confirmed",
  },
  {
    time: "10:00 AM",
    court: "Court 1",
    customer: "Ana Garcia",
    status: "Confirmed",
  },
];

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  });

const statusClass = (status) => {
  switch (status) {
    case "Confirmed":
    case "Verified":
    case "Completed":
      return "bg-success-subtle text-success";

    case "Pending":
      return "bg-warning-subtle text-warning-emphasis";

    case "Partially Paid":
      return "bg-info-subtle text-info-emphasis";

    case "Cancelled":
    case "Rejected":
      return "bg-danger-subtle text-danger";

    default:
      return "bg-secondary-subtle text-secondary";
  }
};

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const user = getUser();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");

    navigate("/");
  };

  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-PH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      <div className="d-flex min-vh-100">
        {/* SIDEBAR */}
        {sidebarOpen && (
          <>
            {/* DESKTOP SIDEBAR */}
            <aside
              className="d-none d-lg-flex flex-column bg-dark text-white flex-shrink-0 p-3"
              style={{ width: "260px" }}
            >
              <Sidebar user={user} menuItems={menuItems} logout={logout} />
            </aside>

            {/* MOBILE SIDEBAR */}
            <div
              className="d-lg-none position-fixed top-0 start-0 bottom-0 bg-dark text-white p-3 overflow-auto"
              style={{
                width: "270px",
                zIndex: 1050,
              }}
            >
              <Sidebar
                user={user}
                menuItems={menuItems}
                logout={logout}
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
                  className="btn btn-primary"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                  <i className="bi bi-list fs-5"></i>
                </button>

                <div>
                  <h5 className="fw-bold mb-0">Dashboard</h5>

                  <small className="text-secondary d-none d-sm-block">
                    Welcome back, {user.name || "Administrator"}!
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
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    3
                  </span>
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
                      <Link to="/admin/settings" className="dropdown-item">
                        <i className="bi bi-gear me-2"></i>
                        Settings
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

          {/* DASHBOARD CONTENT */}
          <div className="container-fluid p-3 p-lg-4">
            {/* WELCOME SECTION */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <h4 className="fw-bold mb-1">Dashboard Overview</h4>

                <p className="text-secondary mb-0">
                  Here's what's happening at OTA Pickleball Court.
                </p>
              </div>

              <div className="text-secondary small">
                <i className="bi bi-calendar3 me-2"></i>
                {formattedDate}
              </div>
            </div>

            {/* SUMMARY CARDS */}
            <div className="row g-3 mb-4">
              {summaryCards.map((card, index) => (
                <div className="col-12 col-sm-6 col-xl-4" key={index}>
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body p-3 p-lg-4">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <p className="text-secondary small fw-semibold mb-2">
                            {card.title}
                          </p>

                          <h3 className="fw-bold mb-2">{card.value}</h3>

                          <small className="text-secondary">
                            {card.change}
                          </small>
                        </div>

                        <div
                          className={`rounded-3 bg-${card.color}-subtle text-${card.color} d-flex align-items-center justify-content-center`}
                          style={{
                            width: "48px",
                            height: "48px",
                          }}
                        >
                          <i className={`bi ${card.icon} fs-4`}></i>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* QUICK ACTIONS */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body p-3 p-lg-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold mb-0">Quick Actions</h5>
                </div>

                <div className="row g-2">
                  <div className="col-6 col-md-3">
                    <Link
                      to="/admin/create-reservation"
                      className="btn btn-primary w-100 py-3"
                    >
                      <i className="bi bi-plus-circle d-block fs-4 mb-1"></i>
                      <small>Create Reservation</small>
                    </Link>
                  </div>

                  <div className="col-6 col-md-3">
                    <Link
                      to="/admin/reservations"
                      className="btn btn-outline-primary w-100 py-3"
                    >
                      <i className="bi bi-calendar-check d-block fs-4 mb-1"></i>
                      <small>Reservations</small>
                    </Link>
                  </div>

                  <div className="col-6 col-md-3">
                    <Link
                      to="/admin/payments"
                      className="btn btn-outline-primary w-100 py-3"
                    >
                      <i className="bi bi-credit-card d-block fs-4 mb-1"></i>
                      <small>Payments</small>
                    </Link>
                  </div>

                  <div className="col-6 col-md-3">
                    <Link
                      to="/admin/courts"
                      className="btn btn-outline-primary w-100 py-3"
                    >
                      <i className="bi bi-grid-3x3 d-block fs-4 mb-1"></i>
                      <small>Manage Courts</small>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* SCHEDULE AND INCOME */}
            <div className="row g-3 mb-4">
              {/* TODAY'S SCHEDULE */}
              <div className="col-12 col-xl-7">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-header bg-white border-0 p-3 p-lg-4">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <h5 className="fw-bold mb-1">Today's Schedule</h5>
                        <small className="text-secondary">
                          Upcoming court reservations
                        </small>
                      </div>

                      <Link
                        to="/admin/calendar"
                        className="btn btn-sm btn-outline-primary"
                      >
                        View Calendar
                      </Link>
                    </div>
                  </div>

                  <div className="card-body p-3 p-lg-4 pt-0">
                    {schedule.map((item, index) => (
                      <div
                        key={index}
                        className="d-flex align-items-center gap-3 border-bottom py-3"
                      >
                        <div
                          className="bg-primary-subtle text-primary rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: "55px",
                            height: "55px",
                          }}
                        >
                          <i className="bi bi-clock fs-4"></i>
                        </div>

                        <div className="flex-grow-1">
                          <h6 className="fw-bold mb-1">{item.customer}</h6>

                          <small className="text-secondary">
                            {item.court} · {item.time}
                          </small>
                        </div>

                        <span
                          className={`badge rounded-pill ${statusClass(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* INCOME SUMMARY */}
              <div className="col-12 col-xl-5">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-header bg-white border-0 p-3 p-lg-4">
                    <h5 className="fw-bold mb-1">Income Summary</h5>

                    <small className="text-secondary">
                      Monthly financial overview
                    </small>
                  </div>

                  <div className="card-body p-3 p-lg-4">
                    <div className="bg-primary rounded-3 text-white p-4 mb-3">
                      <small className="opacity-75">Total Monthly Income</small>

                      <h2 className="fw-bold mt-2 mb-1">₱42,800.00</h2>

                      <small>
                        <i className="bi bi-graph-up-arrow me-1"></i>
                        8.5% increase from last month
                      </small>
                    </div>

                    <div className="d-flex justify-content-between align-items-center border-bottom py-3">
                      <div>
                        <small className="text-secondary">
                          Verified Payments
                        </small>
                        <h6 className="fw-bold mb-0">₱38,300.00</h6>
                      </div>

                      <span className="badge bg-success-subtle text-success">
                        Verified
                      </span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center border-bottom py-3">
                      <div>
                        <small className="text-secondary">
                          Pending Payments
                        </small>
                        <h6 className="fw-bold mb-0">₱4,500.00</h6>
                      </div>

                      <span className="badge bg-warning-subtle text-warning-emphasis">
                        Pending
                      </span>
                    </div>

                    <Link
                      to="/admin/income-reports"
                      className="btn btn-outline-primary w-100 mt-3"
                    >
                      View Income Reports
                      <i className="bi bi-arrow-right ms-2"></i>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* RECENT RESERVATIONS */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white border-0 p-3 p-lg-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <div>
                    <h5 className="fw-bold mb-1">Recent Reservations</h5>

                    <small className="text-secondary">
                      Latest customer bookings
                    </small>
                  </div>

                  <Link
                    to="/admin/reservations"
                    className="btn btn-outline-primary btn-sm"
                  >
                    View All
                    <i className="bi bi-arrow-right ms-2"></i>
                  </Link>
                </div>
              </div>

              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th className="px-3 py-3">Booking ID</th>
                        <th className="py-3">Customer</th>
                        <th className="py-3">Court</th>
                        <th className="py-3">Date</th>
                        <th className="py-3">Time</th>
                        <th className="py-3">Amount</th>
                        <th className="py-3">Payment</th>
                        <th className="py-3">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {reservations.map((reservation) => (
                        <tr key={reservation.id}>
                          <td className="px-3 fw-semibold text-primary">
                            {reservation.id}
                          </td>

                          <td>{reservation.customer}</td>

                          <td>{reservation.court}</td>

                          <td>{reservation.date}</td>

                          <td className="small">{reservation.time}</td>

                          <td className="fw-semibold">
                            {formatCurrency(reservation.amount)}
                          </td>

                          <td>
                            <span
                              className={`badge rounded-pill ${statusClass(
                                reservation.payment
                              )}`}
                            >
                              {reservation.payment}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`badge rounded-pill ${statusClass(
                                reservation.status
                              )}`}
                            >
                              {reservation.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* RECENT PAYMENTS */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white border-0 p-3 p-lg-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <div>
                    <h5 className="fw-bold mb-1">Recent Payments</h5>

                    <small className="text-secondary">
                      Customer payment submissions
                    </small>
                  </div>

                  <Link
                    to="/admin/payments"
                    className="btn btn-outline-primary btn-sm"
                  >
                    Manage Payments
                    <i className="bi bi-arrow-right ms-2"></i>
                  </Link>
                </div>
              </div>

              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th className="px-3 py-3">Payment ID</th>
                        <th className="py-3">Customer</th>
                        <th className="py-3">Reference Number</th>
                        <th className="py-3">Amount Paid</th>
                        <th className="py-3">Date Submitted</th>
                        <th className="py-3">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {payments.map((payment) => (
                        <tr key={payment.id}>
                          <td className="px-3 fw-semibold text-primary">
                            {payment.id}
                          </td>

                          <td>{payment.customer}</td>

                          <td>{payment.reference}</td>

                          <td className="fw-semibold">
                            {formatCurrency(payment.amount)}
                          </td>

                          <td>{payment.date}</td>

                          <td>
                            <span
                              className={`badge rounded-pill ${statusClass(
                                payment.status
                              )}`}
                            >
                              {payment.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* FOOTER */}
            <div className="text-center text-secondary small py-3">
              © 2026 OTA Pickleball Court. All rights reserved.
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

/* SIDEBAR COMPONENT */
function Sidebar({ user, menuItems, logout, closeSidebar }) {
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
              {user.name || "Administrator"}
            </div>

            <small className="text-white-50">Administrator</small>
          </div>
        </div>
      </div>

      {/* NAVIGATION */}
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

      {/* LOGOUT */}
      <div className="border-top border-secondary pt-3 mt-3">
        <button className="btn btn-outline-light w-100" onClick={logout}>
          <i className="bi bi-box-arrow-left me-2"></i>
          Logout
        </button>
      </div>
    </div>
  );
}
