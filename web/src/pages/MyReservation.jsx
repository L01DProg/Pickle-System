import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";

export default function MyReservations() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [sidebarOpen, setSidebarOpen] = useState(true);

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

  const allReservations = JSON.parse(
    localStorage.getItem("reservations") || "[]"
  );

  const allPayments = JSON.parse(localStorage.getItem("payments") || "[]");

  const reservations = allReservations
    .filter(
      (booking) =>
        booking.customer_name === user.name || booking.customer_id === user.id
    )
    .sort(
      (a, b) => new Date(b.reservation_date) - new Date(a.reservation_date)
    );

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const getPayment = (bookingId) =>
    allPayments.find((payment) => payment.booking_id === bookingId);

  const getPaymentBadge = (status) => {
    switch (status) {
      case "Verified":
      case "Paid":
        return "bg-success";
      case "Pending Verification":
        return "bg-warning text-dark";
      case "Rejected":
        return "bg-danger";
      default:
        return "bg-secondary";
    }
  };

  const getReservationBadge = (status) => {
    switch (status) {
      case "Confirmed":
        return "bg-success";
      case "Cancelled":
        return "bg-danger";
      case "Pending":
        return "bg-warning text-dark";
      default:
        return "bg-secondary";
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      <div className="d-flex min-vh-100">
        {sidebarOpen && (
          <>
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

            <div
              className="d-lg-none position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
              style={{ zIndex: 1040 }}
              onClick={() => setSidebarOpen(false)}
            ></div>
          </>
        )}

        <main className="flex-grow-1 overflow-hidden">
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
                  <h5 className="fw-bold mb-0">My Reservations</h5>
                  <small className="text-secondary d-none d-sm-block">
                    View and manage your court bookings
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

          <div className="container py-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
              <div>
                <h2 className="fw-bold mb-1">My Reservations</h2>
                <p className="text-secondary mb-0">
                  Welcome, {user.name || "Customer"}! Manage your court bookings
                  here.
                </p>
              </div>

              <button
                onClick={() => navigate("/customer/book")}
                className="btn btn-primary fw-semibold"
              >
                <i className="bi bi-plus-circle me-2"></i>
                Book a Court
              </button>
            </div>

            {location.state?.message && (
              <div className="alert alert-success alert-dismissible fade show">
                <i className="bi bi-check-circle me-2"></i>
                {location.state.message}
                <button
                  type="button"
                  className="btn-close"
                  data-bs-dismiss="alert"
                  aria-label="Close"
                ></button>
              </div>
            )}

            <div className="row g-3 mb-4">
              <div className="col-6 col-md-4">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-3">
                    <i className="bi bi-calendar-check fs-3 text-primary"></i>
                    <h3 className="fw-bold mt-2 mb-0">{reservations.length}</h3>
                    <small className="text-secondary">Total Reservations</small>
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-4">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-3">
                    <i className="bi bi-clock-history fs-3 text-warning"></i>
                    <h3 className="fw-bold mt-2 mb-0">
                      {
                        reservations.filter(
                          (booking) => booking.booking_status === "Pending"
                        ).length
                      }
                    </h3>
                    <small className="text-secondary">
                      Pending Reservations
                    </small>
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-4">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-3">
                    <i className="bi bi-check-circle fs-3 text-success"></i>
                    <h3 className="fw-bold mt-2 mb-0">
                      {
                        reservations.filter(
                          (booking) =>
                            booking.payment_status === "Verified" ||
                            booking.payment_status === "Paid"
                        ).length
                      }
                    </h3>
                    <small className="text-secondary">Verified Payments</small>
                  </div>
                </div>
              </div>
            </div>

            <h5 className="fw-bold mb-3">Reservation History</h5>

            {reservations.length === 0 ? (
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5">
                  <i className="bi bi-calendar-x display-3 text-secondary"></i>
                  <h5 className="fw-bold mt-3">No Reservations Yet</h5>
                  <p className="text-secondary">
                    You haven't made any court reservations.
                  </p>
                  <button
                    onClick={() => navigate("/customer/book")}
                    className="btn btn-primary"
                  >
                    <i className="bi bi-plus-circle me-2"></i>
                    Book Your First Court
                  </button>
                </div>
              </div>
            ) : (
              <div className="row g-3">
                {reservations.map((booking) => {
                  const payment = getPayment(booking.id);

                  const paymentStatus =
                    booking.payment_status ||
                    payment?.payment_status ||
                    "Pending";

                  const reservationStatus = booking.booking_status || "Pending";

                  return (
                    <div className="col-12" key={booking.id}>
                      <div className="card border-0 shadow-sm">
                        <div className="card-body p-3 p-md-4">
                          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                            <div>
                              <small className="text-secondary">
                                BOOKING REFERENCE
                              </small>
                              <h5 className="fw-bold mb-1">
                                {booking.booking_reference || booking.id}
                              </h5>
                            </div>

                            <span
                              className={`badge ${getReservationBadge(
                                reservationStatus
                              )} p-2`}
                            >
                              {reservationStatus}
                            </span>
                          </div>

                          <hr />

                          <div className="row g-3">
                            <div className="col-6 col-md-3">
                              <small className="text-secondary d-block">
                                Court
                              </small>
                              <strong>
                                <i className="bi bi-dribbble text-primary me-2"></i>
                                {booking.court_name}
                              </strong>
                            </div>

                            <div className="col-6 col-md-3">
                              <small className="text-secondary d-block">
                                Reservation Date
                              </small>
                              <strong>
                                <i className="bi bi-calendar-event text-primary me-2"></i>
                                {booking.reservation_date}
                              </strong>
                            </div>

                            <div className="col-6 col-md-3">
                              <small className="text-secondary d-block">
                                Time
                              </small>
                              <strong>
                                <i className="bi bi-clock text-primary me-2"></i>
                                {booking.time}
                              </strong>
                            </div>

                            <div className="col-6 col-md-3">
                              <small className="text-secondary d-block">
                                Duration
                              </small>
                              <strong>1 Hour</strong>
                            </div>
                          </div>

                          <hr />

                          <div className="row g-3">
                            <div className="col-6 col-md-4">
                              <small className="text-secondary d-block">
                                Total Amount
                              </small>
                              <h5 className="fw-bold mb-0">
                                ₱{formatAmount(booking.total_amount)}
                              </h5>
                            </div>

                            <div className="col-6 col-md-4">
                              <small className="text-secondary d-block">
                                Downpayment
                              </small>
                              <h5 className="fw-bold text-primary mb-0">
                                ₱{formatAmount(booking.downpayment)}
                              </h5>
                            </div>

                            <div className="col-12 col-md-4">
                              <small className="text-secondary d-block mb-1">
                                Payment Status
                              </small>
                              <span
                                className={`badge ${getPaymentBadge(
                                  paymentStatus
                                )} p-2`}
                              >
                                {paymentStatus}
                              </span>
                            </div>
                          </div>

                          {payment && (
                            <div className="alert alert-light border mt-3 mb-0">
                              <small className="text-secondary d-block">
                                GCash Reference Number
                              </small>
                              <strong>{payment.reference_number}</strong>
                            </div>
                          )}

                          {paymentStatus === "Pending" && (
                            <div className="mt-3">
                              <button
                                className="btn btn-primary"
                                onClick={() => {
                                  localStorage.setItem(
                                    "pendingPayment",
                                    JSON.stringify(booking)
                                  );

                                  navigate("/customer/payment-instructions", {
                                    state: { booking },
                                  });
                                }}
                              >
                                <i className="bi bi-wallet2 me-2"></i>
                                Proceed to Payment
                              </button>
                            </div>
                          )}

                          {paymentStatus === "Pending Verification" && (
                            <div className="alert alert-warning mt-3 mb-0">
                              <i className="bi bi-hourglass-split me-2"></i>
                              Your payment is waiting for administrator
                              verification.
                            </div>
                          )}

                          {(paymentStatus === "Verified" ||
                            paymentStatus === "Paid") && (
                            <div className="alert alert-success mt-3 mb-0">
                              <i className="bi bi-check-circle me-2"></i>
                              Your payment has been verified.
                            </div>
                          )}

                          {paymentStatus === "Rejected" && (
                            <div className="alert alert-danger mt-3 mb-0">
                              <i className="bi bi-x-circle me-2"></i>
                              Your payment was rejected. Please contact the
                              administrator.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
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
    </div>
  );
}

function Sidebar({ user, menuItems, handleLogout, closeSidebar }) {
  const location = useLocation();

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
              {user.name || "Customer"}
            </div>
            <small className="text-white-50">Customer</small>
          </div>
        </div>
      </div>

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

      <div className="border-top border-secondary pt-3 mt-3">
        <button className="btn btn-outline-light w-100" onClick={handleLogout}>
          <i className="bi bi-box-arrow-left me-2"></i>
          Logout
        </button>
      </div>
    </div>
  );
}
