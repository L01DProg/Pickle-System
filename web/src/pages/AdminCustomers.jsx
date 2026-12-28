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

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-PH", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

export default function AdminCustomers() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [users, setUsers] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    const loadData = () => {
      const savedUsers = JSON.parse(localStorage.getItem("users") || "[]");
      const savedReservations = JSON.parse(
        localStorage.getItem("reservations") || "[]"
      );

      setUsers(Array.isArray(savedUsers) ? savedUsers : []);
      setReservations(
        Array.isArray(savedReservations) ? savedReservations : []
      );
    };

    loadData();

    window.addEventListener("storage", loadData);

    return () => {
      window.removeEventListener("storage", loadData);
    };
  }, []);

  const customers = useMemo(() => {
    const customerMap = new Map();

    const getCustomerKey = (customer) => {
      if (customer.email && customer.email !== "N/A") {
        return `email-${String(customer.email).toLowerCase()}`;
      }

      if (customer.phone && customer.phone !== "N/A") {
        return `phone-${String(customer.phone).toLowerCase()}`;
      }

      return `name-${String(customer.name || "Customer").toLowerCase()}`;
    };

    // REGISTERED CUSTOMERS
    users
      .filter(
        (user) => !user.role || String(user.role).toLowerCase() === "customer"
      )
      .forEach((user) => {
        const customer = {
          id: user.id,
          name: user.name || "Customer",
          email: user.email || "N/A",
          phone: user.phone || user.phone_number || "N/A",
        };

        customerMap.set(getCustomerKey(customer), customer);
      });

    // CUSTOMERS FROM RESERVATIONS
    reservations.forEach((reservation) => {
      const customer = {
        id: reservation.customer_id || reservation.id,
        name: reservation.customer_name || "Customer",
        email: reservation.customer_email || "N/A",
        phone: reservation.customer_contact || "N/A",
      };

      const key = getCustomerKey(customer);

      if (!customerMap.has(key)) {
        customerMap.set(key, customer);
      }
    });

    return Array.from(customerMap.values()).map((customer) => {
      const customerReservations = reservations.filter((reservation) => {
        const emailMatch =
          customer.email !== "N/A" &&
          String(reservation.customer_email || "").toLowerCase() ===
            String(customer.email).toLowerCase();

        const phoneMatch =
          customer.phone !== "N/A" &&
          String(reservation.customer_contact || "").toLowerCase() ===
            String(customer.phone).toLowerCase();

        const nameMatch =
          String(reservation.customer_name || "").toLowerCase() ===
          String(customer.name || "").toLowerCase();

        return emailMatch || phoneMatch || nameMatch;
      });

      return {
        ...customer,
        totalReservations: customerReservations.length,
        totalSpent: customerReservations
          .filter((reservation) => reservation.booking_status !== "Cancelled")
          .reduce(
            (total, reservation) =>
              total + Number(reservation.total_amount || 0),
            0
          ),
        lastBooking:
          customerReservations.length > 0
            ? [...customerReservations].sort(
                (a, b) =>
                  new Date(b.reservation_date) - new Date(a.reservation_date)
              )[0].reservation_date
            : null,
        customerReservations,
      };
    });
  }, [users, reservations]);

  const filteredCustomers = useMemo(() => {
    const keyword = search.toLowerCase();

    return customers.filter(
      (customer) =>
        String(customer.name).toLowerCase().includes(keyword) ||
        String(customer.email).toLowerCase().includes(keyword) ||
        String(customer.phone).toLowerCase().includes(keyword)
    );
  }, [customers, search]);

  const totalBookings = reservations.length;

  const activeCustomers = customers.filter(
    (customer) => customer.totalReservations > 0
  ).length;

  const totalRevenue = reservations
    .filter((reservation) => reservation.booking_status !== "Cancelled")
    .reduce(
      (total, reservation) => total + Number(reservation.total_amount || 0),
      0
    );

  const getStatusColor = (status) => {
    switch (status) {
      case "Confirmed":
        return "success";
      case "Pending":
        return "warning";
      case "Cancelled":
        return "danger";
      case "Completed":
        return "primary";
      default:
        return "secondary";
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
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
                  <h5 className="fw-bold mb-0">Customer Management</h5>
                  <small className="text-secondary d-none d-sm-block">
                    Manage and view registered customers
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

          <div className="container-fluid p-3 p-md-4">
            {/* PAGE TITLE */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <h4 className="fw-bold mb-1">Customers</h4>
                <p className="text-muted mb-0">
                  View customer information and reservation activity.
                </p>
              </div>

              <button
                className="btn btn-outline-primary"
                onClick={() => {
                  const csvRows = [
                    ["Name", "Email", "Phone", "Reservations", "Total Spent"],
                    ...filteredCustomers.map((customer) => [
                      customer.name,
                      customer.email,
                      customer.phone,
                      customer.totalReservations,
                      customer.totalSpent,
                    ]),
                  ];

                  const csvContent = csvRows
                    .map((row) =>
                      row
                        .map(
                          (value) =>
                            `"${String(value ?? "").replace(/"/g, '""')}"`
                        )
                        .join(",")
                    )
                    .join("\n");

                  const blob = new Blob([csvContent], {
                    type: "text/csv;charset=utf-8;",
                  });

                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");

                  link.href = url;
                  link.download = "ota-customers.csv";
                  link.click();

                  URL.revokeObjectURL(url);
                }}
              >
                <i className="bi bi-download me-2"></i>
                Export Customers
              </button>
            </div>

            {/* SUMMARY CARDS */}
            <div className="row g-3 mb-4">
              <div className="col-6 col-lg-3">
                <SummaryCard
                  icon="people"
                  title="Total Customers"
                  value={customers.length}
                  color="primary"
                />
              </div>

              <div className="col-6 col-lg-3">
                <SummaryCard
                  icon="calendar-check"
                  title="Total Reservations"
                  value={totalBookings}
                  color="success"
                />
              </div>

              <div className="col-6 col-lg-3">
                <SummaryCard
                  icon="person-check"
                  title="Customers with Bookings"
                  value={activeCustomers}
                  color="info"
                />
              </div>

              <div className="col-6 col-lg-3">
                <SummaryCard
                  icon="cash-stack"
                  title="Total Revenue"
                  value={formatCurrency(totalRevenue)}
                  color="warning"
                />
              </div>
            </div>

            {/* CUSTOMER TABLE */}
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white border-0 p-3 p-md-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                  <div>
                    <h5 className="fw-bold mb-1">
                      <i className="bi bi-people text-primary me-2"></i>
                      Customer List
                    </h5>
                    <small className="text-muted">
                      All registered customers and customers with reservations
                    </small>
                  </div>

                  <div className="input-group" style={{ maxWidth: "350px" }}>
                    <span className="input-group-text bg-white">
                      <i className="bi bi-search"></i>
                    </span>

                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search customer..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="card-body p-0">
                {filteredCustomers.length === 0 ? (
                  <div className="text-center py-5">
                    <i className="bi bi-person-x display-4 text-muted"></i>
                    <h6 className="fw-bold mt-3">No customers found</h6>
                    <p className="text-muted mb-0">
                      Try another search or register a customer first.
                    </p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th className="px-4 py-3">Customer</th>
                          <th>Contact Information</th>
                          <th>Reservations</th>
                          <th>Total Spent</th>
                          <th>Last Booking</th>
                          <th className="text-center">Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredCustomers.map((customer, index) => (
                          <tr key={`${customer.id}-${index}`}>
                            <td className="px-4 py-3">
                              <div className="d-flex align-items-center gap-3">
                                <div
                                  className="rounded-circle bg-primary bg-opacity-10 text-primary fw-bold d-flex align-items-center justify-content-center"
                                  style={{
                                    width: "42px",
                                    height: "42px",
                                    minWidth: "42px",
                                  }}
                                >
                                  {customer.name.charAt(0).toUpperCase()}
                                </div>

                                <div>
                                  <div className="fw-semibold">
                                    {customer.name}
                                  </div>
                                  <small className="text-muted">Customer</small>
                                </div>
                              </div>
                            </td>

                            <td>
                              <div className="small mb-1">
                                <i className="bi bi-envelope text-muted me-2"></i>
                                {customer.email}
                              </div>

                              <div className="small text-muted">
                                <i className="bi bi-telephone me-2"></i>
                                {customer.phone}
                              </div>
                            </td>

                            <td>
                              <span className="badge bg-primary bg-opacity-10 text-primary">
                                {customer.totalReservations} bookings
                              </span>
                            </td>

                            <td className="fw-semibold">
                              {formatCurrency(customer.totalSpent)}
                            </td>

                            <td className="small text-muted">
                              {formatDate(customer.lastBooking)}
                            </td>

                            <td className="text-center">
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => setSelectedCustomer(customer)}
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

              <div className="card-footer bg-white border-0 p-3">
                <small className="text-muted">
                  Showing {filteredCustomers.length} of {customers.length}{" "}
                  customers
                </small>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* CUSTOMER DETAILS MODAL */}
      {selectedCustomer && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Customer Details</h5>

                <button
                  className="btn-close"
                  onClick={() => setSelectedCustomer(null)}
                ></button>
              </div>

              <div className="modal-body">
                {/* CUSTOMER PROFILE */}
                <div className="text-center mb-4">
                  <div
                    className="rounded-circle bg-primary bg-opacity-10 text-primary mx-auto d-flex align-items-center justify-content-center"
                    style={{
                      width: "75px",
                      height: "75px",
                    }}
                  >
                    <i className="bi bi-person-fill fs-1"></i>
                  </div>

                  <h5 className="fw-bold mt-3 mb-1">{selectedCustomer.name}</h5>

                  <span className="badge bg-primary">Customer</span>
                </div>

                <div className="card bg-light border-0 mb-4">
                  <div className="card-body">
                    <h6 className="fw-bold mb-3">Contact Information</h6>

                    <DetailRow
                      label="Full Name"
                      value={selectedCustomer.name}
                    />

                    <DetailRow
                      label="Email Address"
                      value={selectedCustomer.email}
                    />

                    <DetailRow
                      label="Phone Number"
                      value={selectedCustomer.phone}
                    />
                  </div>
                </div>

                {/* BOOKING SUMMARY */}
                <h6 className="fw-bold mb-3">Reservation Summary</h6>

                <div className="row g-3 mb-4">
                  <div className="col-6">
                    <div className="border rounded p-3">
                      <small className="text-muted">Total Reservations</small>
                      <h4 className="fw-bold text-primary mb-0">
                        {selectedCustomer.totalReservations}
                      </h4>
                    </div>
                  </div>

                  <div className="col-6">
                    <div className="border rounded p-3">
                      <small className="text-muted">Total Spent</small>
                      <h5 className="fw-bold text-success mb-0 mt-1">
                        {formatCurrency(selectedCustomer.totalSpent)}
                      </h5>
                    </div>
                  </div>
                </div>

                {/* RESERVATION HISTORY */}
                <h6 className="fw-bold mb-3">Reservation History</h6>

                {selectedCustomer.customerReservations.length === 0 ? (
                  <div className="text-center py-4 border rounded">
                    <i className="bi bi-calendar-x display-5 text-muted"></i>
                    <p className="text-muted mt-2 mb-0">
                      This customer has no reservations yet.
                    </p>
                  </div>
                ) : (
                  <div className="table-responsive border rounded">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th className="ps-3">Booking ID</th>
                          <th>Court</th>
                          <th>Date</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {selectedCustomer.customerReservations.map(
                          (reservation, index) => (
                            <tr key={`${reservation.id}-${index}`}>
                              <td className="ps-3">#{reservation.id}</td>

                              <td>{reservation.court_name || "Court"}</td>

                              <td>
                                {formatDate(reservation.reservation_date)}
                              </td>

                              <td className="fw-semibold">
                                {formatCurrency(reservation.total_amount)}
                              </td>

                              <td>
                                <span
                                  className={`badge text-bg-${getStatusColor(
                                    reservation.booking_status
                                  )}`}
                                >
                                  {reservation.booking_status || "Pending"}
                                </span>
                              </td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-light"
                  onClick={() => setSelectedCustomer(null)}
                >
                  Close
                </button>

                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setSelectedCustomer(null);
                    navigate("/admin/reservations");
                  }}
                >
                  <i className="bi bi-calendar-check me-2"></i>
                  View Reservations
                </button>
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
        <div className="d-flex justify-content-between align-items-center gap-2">
          <div>
            <small className="text-muted">{title}</small>
            <h4 className="fw-bold mb-0 mt-2">{value}</h4>
          </div>

          <div
            className={`bg-${color} bg-opacity-10 text-${color} rounded-3 d-flex align-items-center justify-content-center`}
            style={{
              width: "45px",
              height: "45px",
              minWidth: "45px",
            }}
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
