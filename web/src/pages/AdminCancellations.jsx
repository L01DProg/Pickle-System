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

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  });

const getReservations = () => {
  try {
    return JSON.parse(localStorage.getItem("reservations") || "[]");
  } catch {
    return [];
  }
};

const getCancellationStatus = (reservation) =>
  reservation.cancellation_status ||
  (reservation.booking_status === "Cancelled" ? "Cancelled" : "");

const getStatusClass = (status) => {
  switch (status) {
    case "Cancelled":
      return "bg-danger-subtle text-danger";
    case "Approved":
      return "bg-success-subtle text-success";
    case "Pending":
      return "bg-warning-subtle text-warning-emphasis";
    case "Rejected":
      return "bg-secondary-subtle text-secondary";
    default:
      return "bg-light text-secondary";
  }
};

export default function AdminCancellations() {
  const navigate = useNavigate();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  }, []);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [reservations, setReservations] = useState(getReservations);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedReservation, setSelectedReservation] = useState(null);

  useEffect(() => {
    const updateReservations = () => {
      setReservations(getReservations());
    };

    window.addEventListener("storage", updateReservations);

    return () => {
      window.removeEventListener("storage", updateReservations);
    };
  }, []);

  const cancellationRequests = useMemo(
    () =>
      reservations.filter((reservation) => {
        const status = getCancellationStatus(reservation);

        return (
          status === "Pending" ||
          status === "Approved" ||
          status === "Rejected" ||
          status === "Cancelled"
        );
      }),
    [reservations]
  );

  const pendingCount = cancellationRequests.filter(
    (item) => getCancellationStatus(item) === "Pending"
  ).length;

  const approvedCount = cancellationRequests.filter(
    (item) =>
      getCancellationStatus(item) === "Approved" ||
      getCancellationStatus(item) === "Cancelled"
  ).length;

  const rejectedCount = cancellationRequests.filter(
    (item) => getCancellationStatus(item) === "Rejected"
  ).length;

  const filteredCancellations = cancellationRequests.filter((item) => {
    const status = getCancellationStatus(item);

    const matchesSearch = [
      item.id,
      item.booking_reference,
      item.customer_name,
      item.customer,
      item.court_name,
      item.court,
      item.cancellation_reason,
    ]
      .filter(Boolean)
      .some((value) =>
        String(value).toLowerCase().includes(search.toLowerCase())
      );

    const matchesStatus = statusFilter === "All" || status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  const updateCancellation = (reservation, action) => {
    const actionText = action === "Approved" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionText} this cancellation request?`
    );

    if (!confirmed) return;

    const updatedReservations = reservations.map((item) => {
      if (String(item.id) !== String(reservation.id)) return item;

      return {
        ...item,
        cancellation_status: action,
        cancellation_reviewed_at: new Date().toISOString(),
        cancellation_reviewed_by: user.name || "Administrator",
        booking_status:
          action === "Approved" ? "Cancelled" : item.booking_status,
      };
    });

    localStorage.setItem("reservations", JSON.stringify(updatedReservations));

    setReservations(updatedReservations);
    setSelectedReservation(null);

    window.alert(
      action === "Approved"
        ? "Cancellation request approved successfully."
        : "Cancellation request rejected successfully."
    );
  };

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      <div className="d-flex min-vh-100">
        {/* SIDEBAR */}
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
                  <h5 className="fw-bold mb-0">Cancellations</h5>
                  <small className="text-secondary d-none d-sm-block">
                    Manage reservation cancellation requests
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

          {/* PAGE CONTENT */}
          <div className="container-fluid p-3 p-lg-4">
            {/* TITLE */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <h4 className="fw-bold mb-1">Cancellation Management</h4>
                <p className="text-secondary mb-0">
                  Review and manage customer cancellation requests.
                </p>
              </div>
            </div>

            {/* SUMMARY CARDS */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-sm-6 col-xl-4">
                <SummaryCard
                  title="Total Requests"
                  value={cancellationRequests.length}
                  icon="bi-x-circle"
                  color="primary"
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-4">
                <SummaryCard
                  title="Pending Requests"
                  value={pendingCount}
                  icon="bi-clock-history"
                  color="warning"
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-4">
                <SummaryCard
                  title="Approved / Cancelled"
                  value={approvedCount}
                  icon="bi-check-circle"
                  color="success"
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-4">
                <SummaryCard
                  title="Rejected Requests"
                  value={rejectedCount}
                  icon="bi-x-octagon"
                  color="danger"
                />
              </div>
            </div>

            {/* CANCELLATION TABLE */}
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white border-0 p-3 p-lg-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                  <div>
                    <h5 className="fw-bold mb-1">Cancellation Requests</h5>
                    <small className="text-secondary">
                      View and review cancellation records
                    </small>
                  </div>

                  <div className="d-flex flex-wrap gap-2">
                    <div className="input-group" style={{ minWidth: "220px" }}>
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-search"></i>
                      </span>

                      <input
                        type="text"
                        className="form-control bg-light border-start-0"
                        placeholder="Search cancellations..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>

                    <select
                      className="form-select"
                      style={{ width: "170px" }}
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="All">All Status</option>
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Cancelled">Cancelled</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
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
                        <th className="py-3">Reservation Date</th>
                        <th className="py-3">Amount</th>
                        <th className="py-3">Reason</th>
                        <th className="py-3">Status</th>
                        <th className="py-3 text-center">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredCancellations.length > 0 ? (
                        filteredCancellations.map((item) => {
                          const status = getCancellationStatus(item);

                          return (
                            <tr key={item.id}>
                              <td className="px-3 fw-semibold text-primary">
                                {item.booking_reference || item.id}
                              </td>

                              <td>
                                <div className="fw-semibold">
                                  {item.customer_name ||
                                    item.customer ||
                                    "Customer"}
                                </div>
                                <small className="text-secondary">
                                  {item.customer_contact || ""}
                                </small>
                              </td>

                              <td>{item.court_name || item.court || "N/A"}</td>

                              <td>
                                {item.reservation_date || item.date || "N/A"}
                              </td>

                              <td className="fw-semibold">
                                {formatCurrency(
                                  item.total_amount || item.amount
                                )}
                              </td>

                              <td>
                                <span
                                  className="d-inline-block text-truncate"
                                  style={{ maxWidth: "150px" }}
                                  title={item.cancellation_reason || ""}
                                >
                                  {item.cancellation_reason || "Not provided"}
                                </span>
                              </td>

                              <td>
                                <span
                                  className={`badge rounded-pill ${getStatusClass(
                                    status
                                  )}`}
                                >
                                  {status}
                                </span>
                              </td>

                              <td className="text-center">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => setSelectedReservation(item)}
                                >
                                  <i className="bi bi-eye me-1"></i>
                                  View
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="8" className="text-center py-5">
                            <i className="bi bi-inbox fs-1 text-secondary"></i>
                            <h6 className="fw-bold mt-3">
                              No cancellation requests found
                            </h6>
                            <p className="text-secondary small mb-0">
                              Cancellation requests will appear here when
                              customers submit them.
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="card-footer bg-white border-0 p-3">
                <small className="text-secondary">
                  Showing {filteredCancellations.length} of{" "}
                  {cancellationRequests.length} cancellation requests
                </small>
              </div>
            </div>

            {/* FOOTER */}
            <div className="text-center text-secondary small py-4">
              © 2026 OTA Pickleball Court. All rights reserved.
            </div>
          </div>
        </main>
      </div>

      {/* DETAILS MODAL */}
      {selectedReservation && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={() => setSelectedReservation(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow">
              <div className="modal-header">
                <div>
                  <h5 className="modal-title fw-bold">Cancellation Details</h5>
                  <small className="text-secondary">
                    Booking ID:{" "}
                    {selectedReservation.booking_reference ||
                      selectedReservation.id}
                  </small>
                </div>

                <button
                  className="btn-close"
                  onClick={() => setSelectedReservation(null)}
                ></button>
              </div>

              <div className="modal-body">
                <div className="row g-3">
                  <DetailRow
                    label="Customer"
                    value={
                      selectedReservation.customer_name ||
                      selectedReservation.customer ||
                      "N/A"
                    }
                  />

                  <DetailRow
                    label="Court"
                    value={
                      selectedReservation.court_name ||
                      selectedReservation.court ||
                      "N/A"
                    }
                  />

                  <DetailRow
                    label="Reservation Date"
                    value={
                      selectedReservation.reservation_date ||
                      selectedReservation.date ||
                      "N/A"
                    }
                  />

                  <DetailRow
                    label="Reservation Time"
                    value={
                      selectedReservation.time ||
                      selectedReservation.start_time ||
                      "N/A"
                    }
                  />

                  <DetailRow
                    label="Amount"
                    value={formatCurrency(
                      selectedReservation.total_amount ||
                        selectedReservation.amount
                    )}
                  />

                  <DetailRow
                    label="Payment Status"
                    value={selectedReservation.payment_status || "N/A"}
                  />

                  <DetailRow
                    label="Cancellation Status"
                    value={getCancellationStatus(selectedReservation)}
                  />

                  <div className="col-12">
                    <label className="form-label fw-semibold">
                      Cancellation Reason
                    </label>

                    <div className="bg-light rounded-3 p-3">
                      {selectedReservation.cancellation_reason ||
                        "No cancellation reason provided."}
                    </div>
                  </div>

                  {selectedReservation.cancellation_reviewed_at && (
                    <DetailRow
                      label="Reviewed At"
                      value={new Date(
                        selectedReservation.cancellation_reviewed_at
                      ).toLocaleString("en-PH")}
                    />
                  )}

                  {selectedReservation.cancellation_reviewed_by && (
                    <DetailRow
                      label="Reviewed By"
                      value={selectedReservation.cancellation_reviewed_by}
                    />
                  )}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-light border"
                  onClick={() => setSelectedReservation(null)}
                >
                  Close
                </button>

                {getCancellationStatus(selectedReservation) === "Pending" && (
                  <>
                    <button
                      className="btn btn-outline-danger"
                      onClick={() =>
                        updateCancellation(selectedReservation, "Rejected")
                      }
                    >
                      <i className="bi bi-x-circle me-1"></i>
                      Reject
                    </button>

                    <button
                      className="btn btn-success"
                      onClick={() =>
                        updateCancellation(selectedReservation, "Approved")
                      }
                    >
                      <i className="bi bi-check-circle me-1"></i>
                      Approve Cancellation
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

/* SUMMARY CARD */
function SummaryCard({ title, value, icon, color }) {
  return (
    <div className="card border-0 shadow-sm h-100">
      <div className="card-body p-3 p-lg-4">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <p className="text-secondary small fw-semibold mb-2">{title}</p>
            <h3 className="fw-bold mb-0">{value}</h3>
          </div>

          <div
            className={`rounded-3 bg-${color}-subtle text-${color} d-flex align-items-center justify-content-center`}
            style={{ width: "48px", height: "48px" }}
          >
            <i className={`bi ${icon} fs-4`}></i>
          </div>
        </div>
      </div>
    </div>
  );
}

/* DETAIL ROW */
function DetailRow({ label, value }) {
  return (
    <div className="col-12 col-md-6">
      <label className="form-label fw-semibold small text-secondary mb-1">
        {label}
      </label>
      <div className="fw-semibold">{value || "N/A"}</div>
    </div>
  );
}

/* SIDEBAR */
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
