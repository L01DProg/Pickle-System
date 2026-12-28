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

const getLocalDate = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-PH", {
    month: "long",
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

const getStatusClass = (status) => {
  const value = String(status || "").toLowerCase();

  if (value.includes("confirm") || value.includes("complete")) {
    return "bg-success-subtle text-success";
  }

  if (value.includes("cancel")) {
    return "bg-danger-subtle text-danger";
  }

  if (value.includes("pending")) {
    return "bg-warning-subtle text-warning-emphasis";
  }

  return "bg-secondary-subtle text-secondary";
};

export default function AdminCalendar() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [reservations, setReservations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("reservations") || "[]");
    } catch {
      return [];
    }
  });

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(getLocalDate());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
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

  const updateReservationStatus = (id, status) => {
    const updated = reservations.map((reservation) =>
      String(reservation.id) === String(id)
        ? { ...reservation, booking_status: status }
        : reservation
    );

    saveReservations(updated);

    setSelectedReservation((previous) =>
      previous && String(previous.id) === String(id)
        ? { ...previous, booking_status: status }
        : previous
    );
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const monthName = currentMonth.toLocaleDateString("en-PH", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = useMemo(() => {
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }

    return days;
  }, [firstDay, daysInMonth]);

  const reservationsByDate = useMemo(() => {
    return reservations.reduce((result, reservation) => {
      if (!reservation.reservation_date) return result;

      if (!result[reservation.reservation_date]) {
        result[reservation.reservation_date] = [];
      }

      result[reservation.reservation_date].push(reservation);

      return result;
    }, {});
  }, [reservations]);

  const monthReservations = useMemo(() => {
    return reservations.filter((reservation) => {
      if (!reservation.reservation_date) return false;

      const date = new Date(`${reservation.reservation_date}T00:00:00`);

      return date.getFullYear() === year && date.getMonth() === month;
    });
  }, [reservations, year, month]);

  const confirmedCount = monthReservations.filter(
    (reservation) => reservation.booking_status === "Confirmed"
  ).length;

  const pendingCount = monthReservations.filter(
    (reservation) => reservation.booking_status === "Pending"
  ).length;

  const completedCount = monthReservations.filter(
    (reservation) => reservation.booking_status === "Completed"
  ).length;

  const cancelledCount = monthReservations.filter(
    (reservation) => reservation.booking_status === "Cancelled"
  ).length;

  const selectedDateReservations = useMemo(() => {
    return reservations.filter((reservation) => {
      if (reservation.reservation_date !== selectedDate) return false;

      const keyword = search.toLowerCase();

      const matchesSearch = [
        reservation.id,
        reservation.customer_name,
        reservation.customer_contact,
        reservation.court_name,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword));

      const matchesStatus =
        statusFilter === "All" ||
        String(reservation.booking_status || "Pending").toLowerCase() ===
          statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [reservations, selectedDate, search, statusFilter]);

  const selectedDateTotal = selectedDateReservations.reduce(
    (total, reservation) => total + Number(reservation.total_amount || 0),
    0
  );

  const getDateReservations = (day) => {
    if (!day) return [];

    const date = getLocalDate(new Date(year, month, day));

    return reservationsByDate[date] || [];
  };

  const changeMonth = (direction) => {
    setCurrentMonth(new Date(year, month + direction, 1));
  };

  const goToToday = () => {
    const today = new Date();

    setCurrentMonth(today);
    setSelectedDate(getLocalDate(today));
  };

  const getReservationTime = (reservation) => {
    return reservation.time || reservation.start_time || "Time not specified";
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
                  <h5 className="fw-bold mb-0">Calendar</h5>
                  <small className="text-secondary d-none d-sm-block">
                    Manage court reservation schedules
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
          <div className="p-3 p-lg-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <h4 className="fw-bold mb-1">Reservation Calendar</h4>
                <p className="text-secondary small mb-0">
                  View and manage court bookings by date.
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
                title="Confirmed"
                value={confirmedCount}
                icon="bi-check-circle"
                color="success"
              />

              <SummaryCard
                title="Pending"
                value={pendingCount}
                icon="bi-hourglass-split"
                color="warning"
              />

              <SummaryCard
                title="Completed"
                value={completedCount}
                icon="bi-calendar-check"
                color="primary"
              />

              <SummaryCard
                title="Cancelled"
                value={cancelledCount}
                icon="bi-x-circle"
                color="danger"
              />
            </div>

            <div className="row g-4">
              {/* CALENDAR */}
              <div className="col-12 col-xl-8">
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-3 p-lg-4">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                      <div>
                        <h5 className="fw-bold mb-1">{monthName}</h5>
                        <small className="text-secondary">
                          Select a date to view reservations
                        </small>
                      </div>

                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-outline-secondary btn-sm"
                          onClick={goToToday}
                        >
                          Today
                        </button>

                        <button
                          className="btn btn-outline-secondary btn-sm"
                          onClick={() => changeMonth(-1)}
                        >
                          <i className="bi bi-chevron-left"></i>
                        </button>

                        <button
                          className="btn btn-outline-secondary btn-sm"
                          onClick={() => changeMonth(1)}
                        >
                          <i className="bi bi-chevron-right"></i>
                        </button>
                      </div>
                    </div>

                    {/* WEEKDAYS */}
                    <div className="row g-1 text-center mb-2">
                      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                        (day) => (
                          <div className="col" key={day}>
                            <small className="fw-bold text-secondary">
                              {day}
                            </small>
                          </div>
                        )
                      )}
                    </div>

                    {/* CALENDAR DAYS */}
                    <div className="row g-1">
                      {calendarDays.map((day, index) => {
                        const date = day
                          ? getLocalDate(new Date(year, month, day))
                          : null;

                        const dayReservations = getDateReservations(day);
                        const isToday = date === getLocalDate();
                        const isSelected = date === selectedDate;

                        return (
                          <div className="col" key={index}>
                            <button
                              type="button"
                              disabled={!day}
                              onClick={() => day && setSelectedDate(date)}
                              className={`btn w-100 text-start border rounded-2 p-1 p-md-2 ${
                                isSelected
                                  ? "border-primary border-2 bg-primary bg-opacity-10"
                                  : "border-light bg-white"
                              }`}
                              style={{ minHeight: "105px" }}
                            >
                              {day && (
                                <>
                                  <div className="d-flex justify-content-between align-items-center mb-2">
                                    <span
                                      className={`small fw-semibold ${
                                        isToday
                                          ? "bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center"
                                          : "text-dark"
                                      }`}
                                      style={
                                        isToday
                                          ? { width: "26px", height: "26px" }
                                          : {}
                                      }
                                    >
                                      {day}
                                    </span>

                                    {dayReservations.length > 0 && (
                                      <span className="badge bg-primary rounded-pill">
                                        {dayReservations.length}
                                      </span>
                                    )}
                                  </div>

                                  <div className="d-none d-md-block">
                                    {dayReservations
                                      .slice(0, 2)
                                      .map((reservation) => (
                                        <div
                                          key={reservation.id}
                                          className={`small rounded px-1 py-1 mb-1 text-truncate ${getStatusClass(
                                            reservation.booking_status
                                          )}`}
                                        >
                                          {reservation.customer_name ||
                                            "Customer"}
                                        </div>
                                      ))}

                                    {dayReservations.length > 2 && (
                                      <small className="text-secondary">
                                        +{dayReservations.length - 2} more
                                      </small>
                                    )}
                                  </div>

                                  {dayReservations.length > 0 && (
                                    <div className="d-md-none">
                                      <span
                                        className="d-inline-block bg-primary rounded-circle"
                                        style={{ width: "7px", height: "7px" }}
                                      ></span>
                                    </div>
                                  )}
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* LEGEND */}
                    <div className="d-flex flex-wrap gap-3 mt-4 pt-3 border-top">
                      <Legend color="success" label="Confirmed" />
                      <Legend color="warning" label="Pending" />
                      <Legend color="primary" label="Completed" />
                      <Legend color="danger" label="Cancelled" />
                    </div>
                  </div>
                </div>
              </div>

              {/* DAILY SCHEDULE */}
              <div className="col-12 col-xl-4">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-3 p-lg-4">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <h5 className="fw-bold mb-1">Daily Schedule</h5>
                        <small className="text-secondary">
                          {formatDate(selectedDate)}
                        </small>
                      </div>

                      <span className="badge bg-primary">
                        {selectedDateReservations.length} Bookings
                      </span>
                    </div>

                    {/* SEARCH */}
                    <div className="input-group mb-3">
                      <span className="input-group-text bg-white">
                        <i className="bi bi-search"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search customer or court..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>

                    {/* STATUS FILTER */}
                    <select
                      className="form-select mb-3"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="All">All Statuses</option>
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>

                    {/* RESERVATIONS */}
                    <div className="d-flex flex-column gap-3">
                      {selectedDateReservations.length === 0 ? (
                        <div className="text-center py-5">
                          <i className="bi bi-calendar-x display-5 text-secondary"></i>
                          <h6 className="fw-bold mt-3">
                            No Reservations Found
                          </h6>
                          <small className="text-secondary">
                            No bookings match this date and filter.
                          </small>
                        </div>
                      ) : (
                        selectedDateReservations.map((reservation) => (
                          <div
                            key={reservation.id}
                            className="border rounded-3 p-3"
                          >
                            <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                              <div>
                                <h6 className="fw-bold mb-1">
                                  {reservation.customer_name || "Customer"}
                                </h6>
                                <small className="text-secondary">
                                  Booking #{reservation.id}
                                </small>
                              </div>

                              <span
                                className={`badge ${getStatusClass(
                                  reservation.booking_status
                                )}`}
                              >
                                {reservation.booking_status || "Pending"}
                              </span>
                            </div>

                            <div className="small text-secondary mb-1">
                              <i className="bi bi-geo-alt me-2"></i>
                              {reservation.court_name || "Court"}
                            </div>

                            <div className="small text-secondary mb-2">
                              <i className="bi bi-clock me-2"></i>
                              {getReservationTime(reservation)}
                            </div>

                            <div className="d-flex justify-content-between align-items-center">
                              <strong className="text-primary">
                                {formatCurrency(reservation.total_amount)}
                              </strong>

                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() =>
                                  setSelectedReservation(reservation)
                                }
                              >
                                View Details
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="border-top mt-4 pt-3">
                      <div className="d-flex justify-content-between">
                        <span className="text-secondary small">
                          Displayed booking total
                        </span>
                        <strong className="text-primary">
                          {formatCurrency(selectedDateTotal)}
                        </strong>
                      </div>
                    </div>
                  </div>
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
                    label="Date"
                    value={formatDate(selectedReservation.reservation_date)}
                  />
                  <DetailRow
                    label="Time"
                    value={getReservationTime(selectedReservation)}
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
                    label="Payment Status"
                    value={selectedReservation.payment_status || "Unpaid"}
                  />
                </div>

                <label className="form-label fw-semibold">
                  Update Booking Status
                </label>

                <select
                  className="form-select"
                  value={selectedReservation.booking_status || "Pending"}
                  onChange={(e) =>
                    setSelectedReservation({
                      ...selectedReservation,
                      booking_status: e.target.value,
                    })
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-light"
                  onClick={() => setSelectedReservation(null)}
                >
                  Close
                </button>

                <button
                  className="btn btn-primary"
                  onClick={() =>
                    updateReservationStatus(
                      selectedReservation.id,
                      selectedReservation.booking_status
                    )
                  }
                >
                  <i className="bi bi-check-circle me-2"></i>
                  Save Changes
                </button>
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

/* LEGEND */
function Legend({ color, label }) {
  return (
    <div className="d-flex align-items-center gap-2">
      <span
        className={`bg-${color} rounded-circle`}
        style={{ width: "10px", height: "10px" }}
      ></span>
      <small className="text-secondary">{label}</small>
    </div>
  );
}

/* DETAIL ROW */
function DetailRow({ label, value }) {
  return (
    <div className="d-flex justify-content-between align-items-start gap-3 py-2 border-bottom">
      <span className="text-secondary small">{label}</span>
      <span className="fw-semibold small text-end">{value || "—"}</span>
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
