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

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });

const formatDateTime = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getPaymentStatusColor = (status) => {
  switch (status) {
    case "Verified":
    case "Paid":
      return "success";
    case "Pending Verification":
    case "Pending":
      return "warning";
    case "Rejected":
      return "danger";
    default:
      return "secondary";
  }
};

export default function AdminPayments() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [payments, setPayments] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  const loadPayments = () => {
    const savedPayments = JSON.parse(localStorage.getItem("payments") || "[]");

    const savedReservations = JSON.parse(
      localStorage.getItem("reservations") || "[]"
    );

    setPayments(Array.isArray(savedPayments) ? savedPayments : []);

    setReservations(Array.isArray(savedReservations) ? savedReservations : []);
  };

  useEffect(() => {
    loadPayments();

    const handleStorage = () => loadPayments();

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        String(payment.id || "")
          .toLowerCase()
          .includes(keyword) ||
        String(payment.booking_id || "")
          .toLowerCase()
          .includes(keyword) ||
        String(payment.booking_reference || "")
          .toLowerCase()
          .includes(keyword) ||
        String(payment.customer_name || "")
          .toLowerCase()
          .includes(keyword) ||
        String(payment.reference_number || "")
          .toLowerCase()
          .includes(keyword);

      const matchesStatus =
        statusFilter === "All" || payment.payment_status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [payments, search, statusFilter]);

  const pendingPayments = payments.filter(
    (payment) =>
      payment.payment_status === "Pending Verification" ||
      payment.payment_status === "Pending"
  );

  const verifiedPayments = payments.filter(
    (payment) =>
      payment.payment_status === "Verified" || payment.payment_status === "Paid"
  );

  const rejectedPayments = payments.filter(
    (payment) => payment.payment_status === "Rejected"
  );

  const totalVerifiedAmount = verifiedPayments.reduce(
    (total, payment) => total + Number(payment.amount_paid || 0),
    0
  );

  const updatePayment = (paymentId, newStatus) => {
    const paymentToUpdate = payments.find(
      (payment) => String(payment.id) === String(paymentId)
    );

    if (!paymentToUpdate) return;

    const confirmationMessage =
      newStatus === "Verified"
        ? "Are you sure you want to verify this payment?"
        : "Are you sure you want to reject this payment?";

    if (!window.confirm(confirmationMessage)) return;

    const updatedPayments = payments.map((payment) =>
      String(payment.id) === String(paymentId)
        ? {
            ...payment,
            payment_status: newStatus,
            verified_at:
              newStatus === "Verified" ? new Date().toISOString() : null,
          }
        : payment
    );

    const updatedReservations = reservations.map((reservation) => {
      const matchesBooking =
        String(reservation.id) === String(paymentToUpdate.booking_id);

      if (!matchesBooking) return reservation;

      return {
        ...reservation,
        payment_status: newStatus === "Verified" ? "Verified" : "Rejected",
        booking_status:
          newStatus === "Verified"
            ? "Confirmed"
            : reservation.booking_status === "Confirmed"
            ? "Pending"
            : reservation.booking_status,
      };
    });

    setPayments(updatedPayments);
    setReservations(updatedReservations);

    localStorage.setItem("payments", JSON.stringify(updatedPayments));

    localStorage.setItem("reservations", JSON.stringify(updatedReservations));

    setSelectedPayment(null);

    alert(
      newStatus === "Verified"
        ? "Payment successfully verified. Reservation confirmed."
        : "Payment rejected successfully."
    );
  };

  const getBooking = (payment) => {
    return reservations.find(
      (reservation) => String(reservation.id) === String(payment.booking_id)
    );
  };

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
              style={{ width: "270px", zIndex: 1050 }}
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
                  <h5 className="fw-bold mb-0">Payment Management</h5>
                  <small className="text-secondary d-none d-sm-block">
                    Review and manage customer payments
                  </small>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2">
                <button
                  className="btn btn-light border position-relative"
                  onClick={() => setStatusFilter("Pending Verification")}
                  title="Pending payments"
                >
                  <i className="bi bi-bell fs-5"></i>

                  {pendingPayments.length > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                      {pendingPayments.length}
                    </span>
                  )}
                </button>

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

          <div className="container-fluid p-3 p-md-4">
            {/* SUMMARY CARDS */}
            <div className="row g-3 mb-4">
              <div className="col-6 col-lg-3">
                <SummaryCard
                  icon="cash-stack"
                  title="Total Payments"
                  value={payments.length}
                  color="primary"
                />
              </div>

              <div className="col-6 col-lg-3">
                <SummaryCard
                  icon="clock-history"
                  title="Pending Verification"
                  value={pendingPayments.length}
                  color="warning"
                />
              </div>

              <div className="col-6 col-lg-3">
                <SummaryCard
                  icon="check-circle"
                  title="Verified Payments"
                  value={verifiedPayments.length}
                  color="success"
                />
              </div>

              <div className="col-6 col-lg-3">
                <SummaryCard
                  icon="x-circle"
                  title="Rejected Payments"
                  value={rejectedPayments.length}
                  color="danger"
                />
              </div>
            </div>

            {/* TOTAL VERIFIED AMOUNT */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body p-3 p-md-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                  <div>
                    <small className="text-muted fw-semibold">
                      TOTAL VERIFIED PAYMENTS
                    </small>
                    <h3 className="fw-bold text-success mb-0 mt-1">
                      {formatCurrency(totalVerifiedAmount)}
                    </h3>
                    <small className="text-muted">
                      Based on verified payment records
                    </small>
                  </div>

                  <div
                    className="rounded-3 bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center"
                    style={{ width: "60px", height: "60px" }}
                  >
                    <i className="bi bi-wallet2 fs-2"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* PAYMENT TABLE */}
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white border-0 p-3 p-md-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                  <div>
                    <h5 className="fw-bold mb-1">Payment Transactions</h5>
                    <small className="text-muted">
                      View customer payment submissions and verify receipts.
                    </small>
                  </div>

                  <span className="badge bg-primary">
                    {filteredPayments.length} Records
                  </span>
                </div>
              </div>

              <div className="card-body p-3 p-md-4">
                {/* SEARCH AND FILTER */}
                <div className="row g-2 mb-4">
                  <div className="col-12 col-md-7">
                    <div className="input-group">
                      <span className="input-group-text bg-white">
                        <i className="bi bi-search"></i>
                      </span>

                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search customer, booking ID, or reference number..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="col-12 col-md-5">
                    <select
                      className="form-select"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="All">All Payment Statuses</option>
                      <option value="Pending Verification">
                        Pending Verification
                      </option>
                      <option value="Verified">Verified</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                </div>

                {/* TABLE */}
                {filteredPayments.length === 0 ? (
                  <div className="text-center py-5">
                    <i className="bi bi-wallet2 display-3 text-muted"></i>
                    <h5 className="fw-bold mt-3">No payment records found</h5>
                    <p className="text-muted mb-0">
                      Customer payment submissions will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle">
                      <thead className="table-light">
                        <tr>
                          <th>Booking ID</th>
                          <th>Customer</th>
                          <th>Reference Number</th>
                          <th>Amount Paid</th>
                          <th>Date Submitted</th>
                          <th>Status</th>
                          <th className="text-center">Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredPayments.map((payment) => (
                          <tr key={payment.id}>
                            <td>
                              <span className="fw-semibold">
                                #{payment.booking_id || "N/A"}
                              </span>
                            </td>

                            <td>
                              <div className="fw-semibold">
                                {payment.customer_name || "Unknown Customer"}
                              </div>
                              <small className="text-muted">
                                {payment.booking_reference || ""}
                              </small>
                            </td>

                            <td>{payment.reference_number || "N/A"}</td>

                            <td className="fw-semibold">
                              {formatCurrency(payment.amount_paid)}
                            </td>

                            <td className="text-nowrap">
                              {formatDateTime(payment.submitted_at)}
                            </td>

                            <td>
                              <span
                                className={`badge text-bg-${getPaymentStatusColor(
                                  payment.payment_status
                                )}`}
                              >
                                {payment.payment_status || "Pending"}
                              </span>
                            </td>

                            <td className="text-center">
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => setSelectedPayment(payment)}
                              >
                                <i className="bi bi-eye me-1"></i>
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* PAYMENT DETAILS MODAL */}
      {selectedPayment && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={() => setSelectedPayment(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Payment Details</h5>

                <button
                  className="btn-close"
                  onClick={() => setSelectedPayment(null)}
                ></button>
              </div>

              <div className="modal-body">
                {(() => {
                  const booking = getBooking(selectedPayment);

                  return (
                    <>
                      {/* PAYMENT STATUS */}
                      <div className="text-center mb-4">
                        <div
                          className="rounded-circle bg-primary bg-opacity-10 text-primary mx-auto d-flex align-items-center justify-content-center"
                          style={{ width: "65px", height: "65px" }}
                        >
                          <i className="bi bi-receipt fs-2"></i>
                        </div>

                        <h5 className="fw-bold mt-2 mb-1">
                          {selectedPayment.customer_name || "Unknown Customer"}
                        </h5>

                        <span
                          className={`badge text-bg-${getPaymentStatusColor(
                            selectedPayment.payment_status
                          )}`}
                        >
                          {selectedPayment.payment_status || "Pending"}
                        </span>
                      </div>

                      {/* PAYMENT INFORMATION */}
                      <div className="card bg-light border-0 mb-4">
                        <div className="card-body">
                          <h6 className="fw-bold mb-3">Payment Information</h6>

                          <DetailRow
                            label="Payment ID"
                            value={`#${selectedPayment.id}`}
                          />

                          <DetailRow
                            label="Booking ID"
                            value={`#${selectedPayment.booking_id || "N/A"}`}
                          />

                          <DetailRow
                            label="Booking Reference"
                            value={selectedPayment.booking_reference}
                          />

                          <DetailRow
                            label="Customer"
                            value={selectedPayment.customer_name}
                          />

                          <DetailRow
                            label="Reference Number"
                            value={selectedPayment.reference_number}
                          />

                          <DetailRow
                            label="Amount Paid"
                            value={formatCurrency(selectedPayment.amount_paid)}
                          />

                          <DetailRow
                            label="Submitted At"
                            value={formatDateTime(selectedPayment.submitted_at)}
                          />

                          <DetailRow
                            label="Payment Status"
                            value={selectedPayment.payment_status}
                          />
                        </div>
                      </div>

                      {/* RESERVATION INFORMATION */}
                      {booking && (
                        <div className="card border mb-4">
                          <div className="card-body">
                            <h6 className="fw-bold mb-3">
                              Reservation Information
                            </h6>

                            <DetailRow
                              label="Court"
                              value={booking.court_name}
                            />

                            <DetailRow
                              label="Reservation Date"
                              value={booking.reservation_date}
                            />

                            <DetailRow
                              label="Time"
                              value={booking.time || booking.start_time}
                            />

                            <DetailRow
                              label="Total Amount"
                              value={formatCurrency(booking.total_amount)}
                            />

                            <DetailRow
                              label="Booking Status"
                              value={booking.booking_status}
                            />
                          </div>
                        </div>
                      )}

                      {/* PAYMENT RECEIPT */}
                      <div>
                        <h6 className="fw-bold mb-3">
                          <i className="bi bi-image text-primary me-2"></i>
                          Payment Receipt
                        </h6>

                        {selectedPayment.screenshot ? (
                          <div className="border rounded p-2 text-center bg-light">
                            <img
                              src={selectedPayment.screenshot}
                              alt="Customer payment receipt"
                              className="img-fluid rounded"
                              style={{
                                maxHeight: "400px",
                                objectFit: "contain",
                              }}
                            />

                            {selectedPayment.screenshot_name && (
                              <small className="d-block text-muted mt-2">
                                {selectedPayment.screenshot_name}
                              </small>
                            )}
                          </div>
                        ) : (
                          <div className="alert alert-warning mb-0">
                            <i className="bi bi-exclamation-circle me-2"></i>
                            No payment screenshot was submitted.
                          </div>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-light"
                  onClick={() => setSelectedPayment(null)}
                >
                  Close
                </button>

                {(selectedPayment.payment_status === "Pending Verification" ||
                  selectedPayment.payment_status === "Pending") && (
                  <>
                    <button
                      className="btn btn-danger"
                      onClick={() =>
                        updatePayment(selectedPayment.id, "Rejected")
                      }
                    >
                      <i className="bi bi-x-circle me-1"></i>
                      Reject Payment
                    </button>

                    <button
                      className="btn btn-success"
                      onClick={() =>
                        updatePayment(selectedPayment.id, "Verified")
                      }
                    >
                      <i className="bi bi-check-circle me-1"></i>
                      Verify Payment
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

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

function SummaryCard({ icon, title, value, color }) {
  return (
    <div className="card border-0 shadow-sm h-100">
      <div className="card-body p-3">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <small className="text-muted">{title}</small>
            <h3 className="fw-bold mb-0 mt-1">{value}</h3>
          </div>

          <div
            className={`bg-${color} bg-opacity-10 text-${color} rounded-3 d-flex align-items-center justify-content-center`}
            style={{ width: "45px", height: "45px" }}
          >
            <i className={`bi bi-${icon} fs-4`}></i>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="d-flex justify-content-between gap-3 border-bottom py-2">
      <span className="text-muted">{label}</span>
      <span className="fw-semibold text-end">{value || "N/A"}</span>
    </div>
  );
}
