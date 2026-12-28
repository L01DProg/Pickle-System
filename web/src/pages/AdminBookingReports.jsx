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

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getStatusColor = (status) => {
  const value = String(status || "").toLowerCase();

  if (["confirmed", "completed"].includes(value)) return "success";
  if (value === "pending") return "warning";
  if (["cancelled", "canceled"].includes(value)) return "danger";

  return "secondary";
};

const getMonthLabel = (date) =>
  date.toLocaleDateString("en-PH", {
    month: "short",
    year: "2-digit",
  });

export default function AdminBookingReports() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [reservations, setReservations] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [courtFilter, setCourtFilter] = useState("All");

  const loadReservations = () => {
    const savedReservations = JSON.parse(
      localStorage.getItem("reservations") || "[]"
    );

    setReservations(Array.isArray(savedReservations) ? savedReservations : []);
  };

  useEffect(() => {
    loadReservations();

    const handleStorage = () => loadReservations();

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

  const confirmedReservations = useMemo(
    () =>
      reservations.filter(
        (item) =>
          String(item.booking_status || "").toLowerCase() === "confirmed"
      ),
    [reservations]
  );

  const pendingReservations = useMemo(
    () =>
      reservations.filter(
        (item) => String(item.booking_status || "").toLowerCase() === "pending"
      ),
    [reservations]
  );

  const cancelledReservations = useMemo(
    () =>
      reservations.filter((item) =>
        ["cancelled", "canceled"].includes(
          String(item.booking_status || "").toLowerCase()
        )
      ),
    [reservations]
  );

  const completedReservations = useMemo(
    () =>
      reservations.filter(
        (item) =>
          String(item.booking_status || "").toLowerCase() === "completed"
      ),
    [reservations]
  );

  const totalBookings = reservations.length;

  const confirmationRate =
    totalBookings > 0
      ? (confirmedReservations.length / totalBookings) * 100
      : 0;

  const uniqueCustomers = useMemo(() => {
    const customers = reservations
      .map((item) => String(item.customer_contact || item.customer_name || ""))
      .filter(Boolean);

    return new Set(customers).size;
  }, [reservations]);

  const courts = useMemo(() => {
    return [
      ...new Set(
        reservations
          .map((item) => item.court_name)
          .filter((name) => name && String(name).trim())
      ),
    ];
  }, [reservations]);

  // Monthly booking activity
  const monthlyBookings = useMemo(() => {
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      const year = date.getFullYear();
      const month = date.getMonth();

      const count = reservations.filter((reservation) => {
        const reservationDate = new Date(reservation.reservation_date);

        return (
          !Number.isNaN(reservationDate.getTime()) &&
          reservationDate.getFullYear() === year &&
          reservationDate.getMonth() === month
        );
      }).length;

      months.push({
        label: getMonthLabel(date),
        count,
      });
    }

    return months;
  }, [reservations]);

  const highestMonthlyBookings = Math.max(
    ...monthlyBookings.map((item) => item.count),
    1
  );

  // Court usage
  const courtUsage = useMemo(() => {
    return courts
      .map((court) => ({
        name: court,
        count: reservations.filter(
          (reservation) => reservation.court_name === court
        ).length,
      }))
      .sort((a, b) => b.count - a.count);
  }, [courts, reservations]);

  const highestCourtUsage = Math.max(
    ...courtUsage.map((item) => item.count),
    1
  );

  // Reservation status breakdown
  const statusBreakdown = [
    {
      label: "Confirmed",
      count: confirmedReservations.length,
      color: "success",
    },
    {
      label: "Pending",
      count: pendingReservations.length,
      color: "warning",
    },
    {
      label: "Cancelled",
      count: cancelledReservations.length,
      color: "danger",
    },
    {
      label: "Completed",
      count: completedReservations.length,
      color: "primary",
    },
  ];

  // Filter reservations
  const filteredReservations = useMemo(() => {
    return reservations.filter((reservation) => {
      const searchValue = search.toLowerCase();

      const matchesSearch = [
        reservation.id,
        reservation.customer_name,
        reservation.customer_contact,
        reservation.court_name,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(searchValue)
      );

      const bookingStatus = String(
        reservation.booking_status || ""
      ).toLowerCase();

      const matchesStatus =
        statusFilter === "All" || bookingStatus === statusFilter.toLowerCase();

      const matchesCourt =
        courtFilter === "All" || reservation.court_name === courtFilter;

      let matchesDate = true;

      if (dateFilter !== "All") {
        const reservationDate = new Date(reservation.reservation_date);

        if (Number.isNaN(reservationDate.getTime())) {
          matchesDate = false;
        } else {
          const now = new Date();

          if (dateFilter === "Today") {
            matchesDate =
              reservationDate.getDate() === now.getDate() &&
              reservationDate.getMonth() === now.getMonth() &&
              reservationDate.getFullYear() === now.getFullYear();
          }

          if (dateFilter === "This Month") {
            matchesDate =
              reservationDate.getMonth() === now.getMonth() &&
              reservationDate.getFullYear() === now.getFullYear();
          }

          if (dateFilter === "This Year") {
            matchesDate = reservationDate.getFullYear() === now.getFullYear();
          }
        }
      }

      return matchesSearch && matchesStatus && matchesDate && matchesCourt;
    });
  }, [reservations, search, statusFilter, dateFilter, courtFilter]);

  // Export CSV
  const exportCSV = () => {
    const headers = [
      "Reservation ID",
      "Customer",
      "Contact",
      "Court",
      "Reservation Date",
      "Time",
      "Total Amount",
      "Downpayment",
      "Payment Status",
      "Booking Status",
    ];

    const rows = filteredReservations.map((reservation) => [
      reservation.id,
      reservation.customer_name,
      reservation.customer_contact,
      reservation.court_name,
      reservation.reservation_date,
      reservation.time || reservation.start_time,
      reservation.total_amount,
      reservation.downpayment,
      reservation.payment_status,
      reservation.booking_status,
    ]);

    const escapeCSV = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `OTA-Booking-Report-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      <div className="d-flex min-vh-100">
        {/* DESKTOP AND MOBILE SIDEBAR */}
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
                  <h5 className="fw-bold mb-0">Booking Reports</h5>
                  <small className="text-secondary d-none d-sm-block">
                    Monitor and analyze court reservation activities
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

          <div className="p-3 p-md-4">
            {/* PAGE INTRODUCTION */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Booking Overview</h5>
                <p className="text-muted mb-0">
                  Track reservation activities, customer bookings, and court
                  utilization.
                </p>
              </div>

              <button
                className="btn btn-primary d-flex align-items-center gap-2"
                onClick={exportCSV}
                disabled={filteredReservations.length === 0}
              >
                <i className="bi bi-download"></i>
                Export Booking Report
              </button>
            </div>

            {/* BOOKING SUMMARY */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-sm-6 col-xl-3">
                <SummaryCard
                  title="Total Bookings"
                  value={totalBookings}
                  icon="bi-calendar-check"
                  color="primary"
                  description="All recorded reservations"
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <SummaryCard
                  title="Confirmed Bookings"
                  value={confirmedReservations.length}
                  icon="bi-check-circle"
                  color="success"
                  description="Approved reservations"
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <SummaryCard
                  title="Pending Bookings"
                  value={pendingReservations.length}
                  icon="bi-clock-history"
                  color="warning"
                  description="Awaiting confirmation"
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <SummaryCard
                  title="Cancelled Bookings"
                  value={cancelledReservations.length}
                  icon="bi-x-circle"
                  color="danger"
                  description="Cancelled reservations"
                />
              </div>
            </div>

            {/* BOOKING PERFORMANCE */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-lg-4">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <p className="text-muted mb-2">Confirmation Rate</p>
                        <h3 className="fw-bold text-success mb-1">
                          {confirmationRate.toFixed(1)}%
                        </h3>
                        <small className="text-muted">
                          Percentage of confirmed bookings
                        </small>
                      </div>

                      <div className="bg-success-subtle text-success rounded-3 p-3">
                        <i className="bi bi-graph-up-arrow fs-4"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12 col-lg-4">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <p className="text-muted mb-2">Unique Customers</p>
                        <h3 className="fw-bold mb-1">{uniqueCustomers}</h3>
                        <small className="text-muted">
                          Customers with recorded bookings
                        </small>
                      </div>

                      <div className="bg-primary-subtle text-primary rounded-3 p-3">
                        <i className="bi bi-people fs-4"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12 col-lg-4">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <p className="text-muted mb-2">Completed Bookings</p>
                        <h3 className="fw-bold text-primary mb-1">
                          {completedReservations.length}
                        </h3>
                        <small className="text-muted">
                          Finished reservations
                        </small>
                      </div>

                      <div className="bg-info-subtle text-info rounded-3 p-3">
                        <i className="bi bi-clipboard-check fs-4"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CHARTS */}
            <div className="row g-3 mb-4">
              {/* MONTHLY BOOKING ACTIVITY */}
              <div className="col-12 col-lg-8">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <div>
                        <h6 className="fw-bold mb-1">
                          Monthly Booking Activity
                        </h6>
                        <small className="text-muted">
                          Number of reservations over the last six months
                        </small>
                      </div>

                      <span className="badge bg-primary-subtle text-primary">
                        Bookings
                      </span>
                    </div>

                    <div
                      className="d-flex align-items-end justify-content-between gap-2"
                      style={{ height: "230px" }}
                    >
                      {monthlyBookings.map((month, index) => {
                        const height =
                          month.count > 0
                            ? Math.max(
                                (month.count / highestMonthlyBookings) * 170,
                                8
                              )
                            : 4;

                        return (
                          <div
                            key={index}
                            className="flex-fill d-flex flex-column align-items-center justify-content-end h-100"
                          >
                            <small className="text-muted mb-2">
                              {month.count}
                            </small>

                            <div
                              className="bg-primary rounded-top w-75"
                              style={{
                                height: `${height}px`,
                                minHeight: "4px",
                              }}
                              title={`${month.label}: ${month.count} bookings`}
                            ></div>

                            <small className="text-muted mt-2">
                              {month.label}
                            </small>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* BOOKING STATUS */}
              <div className="col-12 col-lg-4">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-4">
                    <h6 className="fw-bold mb-1">Booking Status Breakdown</h6>
                    <small className="text-muted">
                      Distribution of reservation statuses
                    </small>

                    <div className="mt-4">
                      {statusBreakdown.map((item) => {
                        const percentage =
                          totalBookings > 0
                            ? (item.count / totalBookings) * 100
                            : 0;

                        return (
                          <div className="mb-4" key={item.label}>
                            <div className="d-flex justify-content-between mb-2">
                              <span className="small fw-semibold">
                                {item.label}
                              </span>

                              <span className="small text-muted">
                                {item.count} ({percentage.toFixed(0)}%)
                              </span>
                            </div>

                            <div className="progress" style={{ height: "9px" }}>
                              <div
                                className={`progress-bar bg-${item.color}`}
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="border-top pt-3 mt-3">
                      <div className="d-flex justify-content-between">
                        <span className="text-muted small">Total Bookings</span>
                        <strong>{totalBookings}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* COURT UTILIZATION */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body p-4">
                <div className="mb-4">
                  <h6 className="fw-bold mb-1">Court Booking Statistics</h6>
                  <small className="text-muted">
                    Number of reservations recorded for each court
                  </small>
                </div>

                {courtUsage.length > 0 ? (
                  <div className="row g-3">
                    {courtUsage.map((court) => {
                      const percentage =
                        (court.count / highestCourtUsage) * 100;

                      return (
                        <div className="col-12 col-md-6" key={court.name}>
                          <div className="border rounded-3 p-3">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <span className="fw-semibold">
                                <i className="bi bi-grid-3x3-gap text-primary me-2"></i>
                                {court.name}
                              </span>

                              <span className="badge bg-primary-subtle text-primary">
                                {court.count} bookings
                              </span>
                            </div>

                            <div className="progress" style={{ height: "9px" }}>
                              <div
                                className="progress-bar bg-primary"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <i className="bi bi-grid fs-1 text-muted"></i>
                    <p className="text-muted mt-2 mb-0">
                      No court booking data available.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* RESERVATION RECORDS */}
            <div className="card border-0 shadow-sm">
              <div className="card-body p-3 p-md-4">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                  <div>
                    <h6 className="fw-bold mb-1">Booking Records</h6>
                    <small className="text-muted">
                      View, search, and filter all reservation records
                    </small>
                  </div>

                  <button
                    className="btn btn-light border btn-sm"
                    onClick={loadReservations}
                  >
                    <i className="bi bi-arrow-clockwise me-2"></i>
                    Refresh
                  </button>
                </div>

                {/* FILTERS */}
                <div className="row g-2 mb-3">
                  <div className="col-12 col-md-4">
                    <div className="input-group">
                      <span className="input-group-text bg-white">
                        <i className="bi bi-search"></i>
                      </span>

                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search customer, court, or ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="col-6 col-md-2">
                    <select
                      className="form-select"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="All">All Statuses</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Pending">Pending</option>
                      <option value="Cancelled">Cancelled</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div className="col-6 col-md-3">
                    <select
                      className="form-select"
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                    >
                      <option value="All">All Dates</option>
                      <option value="Today">Today</option>
                      <option value="This Month">This Month</option>
                      <option value="This Year">This Year</option>
                    </select>
                  </div>

                  <div className="col-12 col-md-3">
                    <select
                      className="form-select"
                      value={courtFilter}
                      onChange={(e) => setCourtFilter(e.target.value)}
                    >
                      <option value="All">All Courts</option>
                      {courts.map((court) => (
                        <option key={court} value={court}>
                          {court}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* TABLE */}
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Booking ID</th>
                        <th>Customer</th>
                        <th>Court</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Amount</th>
                        <th>Payment</th>
                        <th>Booking Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredReservations.length > 0 ? (
                        filteredReservations.map((reservation) => (
                          <tr key={reservation.id}>
                            <td className="fw-semibold">#{reservation.id}</td>

                            <td>
                              <div className="fw-semibold">
                                {reservation.customer_name || "N/A"}
                              </div>
                              <small className="text-muted">
                                {reservation.customer_contact || ""}
                              </small>
                            </td>

                            <td>{reservation.court_name || "N/A"}</td>

                            <td>{formatDate(reservation.reservation_date)}</td>

                            <td>
                              {reservation.time ||
                                reservation.start_time ||
                                "N/A"}
                            </td>

                            <td className="fw-semibold">
                              {formatCurrency(reservation.total_amount)}
                            </td>

                            <td>
                              <span
                                className={`badge bg-${getStatusColor(
                                  reservation.payment_status
                                )}-subtle text-${getStatusColor(
                                  reservation.payment_status
                                )}`}
                              >
                                {reservation.payment_status || "Unpaid"}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`badge bg-${getStatusColor(
                                  reservation.booking_status
                                )}-subtle text-${getStatusColor(
                                  reservation.booking_status
                                )}`}
                              >
                                {reservation.booking_status || "Pending"}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="8" className="text-center py-5">
                            <i className="bi bi-inbox fs-1 text-muted"></i>
                            <p className="text-muted mb-0 mt-2">
                              No booking records found.
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* TABLE FOOTER */}
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3">
                  <small className="text-muted">
                    Showing {filteredReservations.length} of{" "}
                    {reservations.length} bookings
                  </small>

                  <button
                    className="btn btn-primary btn-sm"
                    onClick={exportCSV}
                    disabled={filteredReservations.length === 0}
                  >
                    <i className="bi bi-file-earmark-spreadsheet me-2"></i>
                    Download Report
                  </button>
                </div>
              </div>
            </div>

            {/* FOOTER */}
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

/* SUMMARY CARD */
function SummaryCard({ title, value, icon, color, description }) {
  return (
    <div className="card border-0 shadow-sm h-100">
      <div className="card-body p-4">
        <div className="d-flex align-items-start justify-content-between">
          <div>
            <p className="text-muted mb-2">{title}</p>
            <h3 className="fw-bold mb-1">{value}</h3>
            <small className="text-muted">{description}</small>
          </div>

          <div className={`bg-${color}-subtle text-${color} rounded-3 p-3`}>
            <i className={`bi ${icon} fs-4`}></i>
          </div>
        </div>
      </div>
    </div>
  );
}
