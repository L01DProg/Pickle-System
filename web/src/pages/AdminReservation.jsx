import { useMemo, useState } from "react";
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

const getStatusClass = (status) => {
  const value = String(status || "").toLowerCase();

  if (value.includes("confirm") || value === "paid" || value === "verified") {
    return "bg-success-subtle text-success";
  }

  if (value.includes("cancel") || value.includes("reject")) {
    return "bg-danger-subtle text-danger";
  }

  if (value.includes("verification") || value.includes("pending")) {
    return "bg-warning-subtle text-warning-emphasis";
  }

  if (value.includes("partial")) {
    return "bg-info-subtle text-info-emphasis";
  }

  return "bg-secondary-subtle text-secondary";
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatCurrency = (amount) => {
  return Number(amount || 0).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });
};

export default function AdminReservations() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [reservations, setReservations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("reservations") || "[]");
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedReservation, setSelectedReservation] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  const saveReservations = (updatedReservations) => {
    setReservations(updatedReservations);
    localStorage.setItem("reservations", JSON.stringify(updatedReservations));
  };

  const updateReservation = (id, updates) => {
    const updated = reservations.map((reservation) =>
      String(reservation.id) === String(id)
        ? { ...reservation, ...updates }
        : reservation
    );

    saveReservations(updated);

    if (selectedReservation && String(selectedReservation.id) === String(id)) {
      setSelectedReservation({ ...selectedReservation, ...updates });
    }
  };

  const confirmReservation = (reservation) => {
    if (!window.confirm(`Confirm reservation ${reservation.id}?`)) return;

    updateReservation(reservation.id, {
      booking_status: "Confirmed",
    });
  };

  const cancelReservation = (reservation) => {
    if (!window.confirm(`Cancel reservation ${reservation.id}?`)) return;

    updateReservation(reservation.id, {
      booking_status: "Cancelled",
    });
  };

  const filteredReservations = useMemo(() => {
    return reservations.filter((reservation) => {
      const keyword = search.toLowerCase();

      const matchesSearch = [
        reservation.id,
        reservation.customer_name,
        reservation.customer_contact,
        reservation.court_name,
        reservation.booking_reference,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword));

      const bookingStatus = String(
        reservation.booking_status || "Pending"
      ).toLowerCase();

      const paymentStatus = String(
        reservation.payment_status || "Unpaid"
      ).toLowerCase();

      const matchesStatus =
        statusFilter === "All" || bookingStatus === statusFilter.toLowerCase();

      const matchesPayment =
        paymentFilter === "All" ||
        paymentStatus === paymentFilter.toLowerCase();

      const matchesDate =
        !dateFilter || reservation.reservation_date === dateFilter;

      return matchesSearch && matchesStatus && matchesPayment && matchesDate;
    });
  }, [reservations, search, statusFilter, paymentFilter, dateFilter]);

  const pendingCount = reservations.filter(
    (reservation) =>
      String(reservation.booking_status || "Pending").toLowerCase() ===
      "pending"
  ).length;

  const confirmedCount = reservations.filter(
    (reservation) =>
      String(reservation.booking_status || "").toLowerCase() === "confirmed"
  ).length;

  const cancelledCount = reservations.filter(
    (reservation) =>
      String(reservation.booking_status || "").toLowerCase() === "cancelled"
  ).length;

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPaymentFilter("All");
    setDateFilter("");
  };

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      <div className="d-flex min-vh-100">
        {/* DESKTOP SIDEBAR */}
        {sidebarOpen && (
          <>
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
                  <h5 className="fw-bold mb-0">Reservations</h5>
                  <small className="text-secondary d-none d-sm-block">
                    Manage customer court bookings
                  </small>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2">
                <Link
                  to="/admin/notifications"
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

          <div className="p-3 p-lg-4">
            {/* PAGE TITLE */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <h4 className="fw-bold mb-1">Reservation Management</h4>
                <p className="text-secondary mb-0 small">
                  View, manage, and update all court reservations.
                </p>
              </div>

              <Link to="/admin/create-reservation" className="btn btn-primary">
                <i className="bi bi-plus-circle me-2"></i>
                Create Reservation
              </Link>
            </div>

            {/* SUMMARY CARDS */}
            <div className="row g-3 mb-4">
              <SummaryCard
                title="Total Reservations"
                value={reservations.length}
                icon="bi-calendar-check"
                color="primary"
              />

              <SummaryCard
                title="Pending Reservations"
                value={pendingCount}
                icon="bi-hourglass-split"
                color="warning"
              />

              <SummaryCard
                title="Confirmed Reservations"
                value={confirmedCount}
                icon="bi-check-circle"
                color="success"
              />

              <SummaryCard
                title="Cancelled Reservations"
                value={cancelledCount}
                icon="bi-x-circle"
                color="danger"
              />
            </div>

            {/* RESERVATION TABLE */}
            <div className="card border-0 shadow-sm">
              <div className="card-body p-3 p-lg-4">
                {/* TABLE HEADER */}
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                  <div>
                    <h5 className="fw-bold mb-1">All Reservations</h5>
                    <small className="text-secondary">
                      {filteredReservations.length} reservation(s) found
                    </small>
                  </div>

                  <button
                    className="btn btn-outline-secondary btn-sm"
                    onClick={clearFilters}
                  >
                    <i className="bi bi-arrow-counterclockwise me-1"></i>
                    Clear Filters
                  </button>
                </div>

                {/* FILTERS */}
                <div className="row g-2 mb-4">
                  <div className="col-12 col-lg-4">
                    <div className="input-group">
                      <span className="input-group-text bg-white">
                        <i className="bi bi-search"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search customer, court, booking ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="col-6 col-lg-2">
                    <select
                      className="form-select"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="All">All Booking Status</option>
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="col-6 col-lg-2">
                    <select
                      className="form-select"
                      value={paymentFilter}
                      onChange={(e) => setPaymentFilter(e.target.value)}
                    >
                      <option value="All">All Payments</option>
                      <option value="Paid">Paid</option>
                      <option value="Unpaid">Unpaid</option>
                      <option value="Pending Verification">
                        Pending Verification
                      </option>
                      <option value="Partially Paid">Partially Paid</option>
                    </select>
                  </div>

                  <div className="col-12 col-lg-2">
                    <input
                      type="date"
                      className="form-control"
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                    />
                  </div>

                  <div className="col-12 col-lg-2">
                    <button
                      className="btn btn-primary w-100"
                      onClick={clearFilters}
                    >
                      <i className="bi bi-funnel me-1"></i>
                      Reset
                    </button>
                  </div>
                </div>

                {/* TABLE */}
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th className="text-nowrap small">Booking ID</th>
                        <th className="text-nowrap small">Customer</th>
                        <th className="text-nowrap small">Court</th>
                        <th className="text-nowrap small">Date</th>
                        <th className="text-nowrap small">Time</th>
                        <th className="text-nowrap small">Amount</th>
                        <th className="text-nowrap small">Booking Status</th>
                        <th className="text-nowrap small">Payment Status</th>
                        <th className="text-center small">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredReservations.length > 0 ? (
                        filteredReservations.map((reservation) => (
                          <tr key={reservation.id}>
                            <td className="fw-semibold text-primary small text-nowrap">
                              #{reservation.id}
                            </td>

                            <td>
                              <div className="fw-semibold small">
                                {reservation.customer_name || "Customer"}
                              </div>
                              <small className="text-secondary">
                                {reservation.customer_contact || "No contact"}
                              </small>
                            </td>

                            <td className="small text-nowrap">
                              {reservation.court_name ||
                                `Court ${reservation.court_id || "—"}`}
                            </td>

                            <td className="small text-nowrap">
                              {formatDate(reservation.reservation_date)}
                            </td>

                            <td className="small text-nowrap">
                              {reservation.time ||
                                reservation.start_time ||
                                "—"}
                            </td>

                            <td className="small fw-semibold text-nowrap">
                              {formatCurrency(reservation.total_amount)}
                            </td>

                            <td>
                              <span
                                className={`badge rounded-pill ${getStatusClass(
                                  reservation.booking_status || "Pending"
                                )}`}
                              >
                                {reservation.booking_status || "Pending"}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`badge rounded-pill ${getStatusClass(
                                  reservation.payment_status || "Unpaid"
                                )}`}
                              >
                                {reservation.payment_status || "Unpaid"}
                              </span>
                            </td>

                            <td>
                              <div className="d-flex justify-content-center gap-1">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  title="View details"
                                  onClick={() =>
                                    setSelectedReservation(reservation)
                                  }
                                >
                                  <i className="bi bi-eye"></i>
                                </button>

                                {String(
                                  reservation.booking_status || "Pending"
                                ).toLowerCase() === "pending" && (
                                  <button
                                    className="btn btn-sm btn-outline-success"
                                    title="Confirm reservation"
                                    onClick={() =>
                                      confirmReservation(reservation)
                                    }
                                  >
                                    <i className="bi bi-check-lg"></i>
                                  </button>
                                )}

                                {String(
                                  reservation.booking_status || ""
                                ).toLowerCase() !== "cancelled" && (
                                  <button
                                    className="btn btn-sm btn-outline-danger"
                                    title="Cancel reservation"
                                    onClick={() =>
                                      cancelReservation(reservation)
                                    }
                                  >
                                    <i className="bi bi-x-lg"></i>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="9" className="text-center py-5">
                            <i className="bi bi-calendar-x display-5 text-secondary"></i>
                            <h6 className="fw-bold mt-3">
                              No Reservations Found
                            </h6>
                            <p className="text-secondary small mb-0">
                              There are no reservations matching your filters.
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* TABLE FOOTER */}
                <div className="d-flex flex-wrap justify-content-between align-items-center border-top pt-3 gap-2">
                  <small className="text-secondary">
                    Showing {filteredReservations.length} of{" "}
                    {reservations.length} reservations
                  </small>

                  <Link
                    to="/admin/create-reservation"
                    className="btn btn-primary btn-sm"
                  >
                    <i className="bi bi-plus-lg me-1"></i>
                    New Reservation
                  </Link>
                </div>
              </div>
            </div>

            <div className="text-center text-secondary small py-4">
              © {new Date().getFullYear()} OTA Pickleball Court Management
              System
            </div>
          </div>
        </main>
      </div>

      {/* RESERVATION DETAILS MODAL */}
      {selectedReservation && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1100 }}
          onClick={() => setSelectedReservation(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-primary text-white">
                <div>
                  <h5 className="modal-title fw-bold mb-0">
                    Reservation Details
                  </h5>
                  <small>Booking #{selectedReservation.id}</small>
                </div>

                <button
                  className="btn-close btn-close-white"
                  onClick={() => setSelectedReservation(null)}
                ></button>
              </div>

              <div className="modal-body p-4">
                <div className="text-center mb-4">
                  <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-inline-flex p-3 mb-2">
                    <i className="bi bi-calendar-check display-6"></i>
                  </div>
                  <h5 className="fw-bold mb-1">
                    {selectedReservation.customer_name || "Customer"}
                  </h5>
                  <small className="text-secondary">
                    {selectedReservation.customer_contact ||
                      "No contact information"}
                  </small>
                </div>

                <div className="border rounded-3 p-3 mb-3">
                  <DetailRow
                    label="Booking ID"
                    value={`#${selectedReservation.id}`}
                  />
                  <DetailRow
                    label="Court"
                    value={
                      selectedReservation.court_name ||
                      `Court ${selectedReservation.court_id || "—"}`
                    }
                  />
                  <DetailRow
                    label="Reservation Date"
                    value={formatDate(selectedReservation.reservation_date)}
                  />
                  <DetailRow
                    label="Time"
                    value={
                      selectedReservation.time ||
                      selectedReservation.start_time ||
                      "—"
                    }
                  />
                  <DetailRow
                    label="Total Amount"
                    value={formatCurrency(selectedReservation.total_amount)}
                  />
                  <DetailRow
                    label="Downpayment"
                    value={formatCurrency(selectedReservation.downpayment)}
                  />
                  <DetailRow
                    label="Booking Status"
                    value={selectedReservation.booking_status || "Pending"}
                  />
                  <DetailRow
                    label="Payment Status"
                    value={selectedReservation.payment_status || "Unpaid"}
                  />
                  {selectedReservation.payment_reference && (
                    <DetailRow
                      label="Payment Reference"
                      value={selectedReservation.payment_reference}
                    />
                  )}
                </div>

                <div className="d-flex gap-2">
                  {String(
                    selectedReservation.booking_status || "Pending"
                  ).toLowerCase() === "pending" && (
                    <button
                      className="btn btn-success flex-grow-1"
                      onClick={() => confirmReservation(selectedReservation)}
                    >
                      <i className="bi bi-check-circle me-1"></i>
                      Confirm
                    </button>
                  )}

                  {String(
                    selectedReservation.booking_status || ""
                  ).toLowerCase() !== "cancelled" && (
                    <button
                      className="btn btn-outline-danger flex-grow-1"
                      onClick={() => cancelReservation(selectedReservation)}
                    >
                      <i className="bi bi-x-circle me-1"></i>
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setSelectedReservation(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon, color }) {
  return (
    <div className="col-12 col-sm-6 col-xl-3">
      <div className="card border-0 shadow-sm h-100">
        <div className="card-body p-3">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <small className="text-secondary fw-semibold">{title}</small>
              <h3 className="fw-bold mb-0 mt-2">{value}</h3>
            </div>

            <div className={`bg-${color}-subtle text-${color} rounded-3 p-3`}>
              <i className={`bi ${icon} fs-4`}></i>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="d-flex justify-content-between align-items-start gap-3 py-2 border-bottom">
      <span className="text-secondary small">{label}</span>
      <span className="fw-semibold small text-end">{value || "—"}</span>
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
            <h5 className="fw-bold mb-0">OTA</h5>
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
            <i className="bi bi-person-fill fs-5"></i>
          </div>
          <div className="overflow-hidden">
            <div className="fw-semibold small text-truncate">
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
