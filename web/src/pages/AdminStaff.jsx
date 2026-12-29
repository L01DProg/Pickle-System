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

const initialStaff = [
  {
    id: 1,
    name: "Juan Dela Cruz",
    email: "juan@otapickleball.com",
    phone: "09123456789",
    position: "Court Attendant",
    status: "Active",
    dateAdded: "2026-01-15",
  },
  {
    id: 2,
    name: "Maria Santos",
    email: "maria@otapickleball.com",
    phone: "09987654321",
    position: "Receptionist",
    status: "Active",
    dateAdded: "2026-02-10",
  },
];

function Sidebar({ user, logout, closeSidebar }) {
  return (
    <>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div className="d-flex align-items-center gap-2">
          <div className="bg-primary rounded-3 p-2">
            <i className="bi bi-trophy-fill text-white fs-4"></i>
          </div>
          <div>
            <h5 className="fw-bold mb-0 text-white">OTA</h5>
            <small className="text-white-50">PICKLEBALL</small>
          </div>
        </div>

        <button
          className="btn btn-sm btn-outline-light d-lg-none"
          onClick={closeSidebar}
        >
          <i className="bi bi-x-lg"></i>
        </button>
      </div>

      <div className="bg-white bg-opacity-10 rounded-3 p-3 mb-4">
        <div className="d-flex align-items-center gap-2">
          <div
            className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
            style={{ width: 40, height: 40 }}
          >
            <i className="bi bi-person-fill fs-5"></i>
          </div>
          <div className="overflow-hidden">
            <div className="fw-semibold text-white text-truncate">
              {user?.name || "Administrator"}
            </div>
            <small className="text-white-50">Administrator</small>
          </div>
        </div>
      </div>

      <small className="text-uppercase text-white-50 fw-semibold mb-2">
        Main Menu
      </small>

      <nav className="nav flex-column gap-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/admin"}
            onClick={closeSidebar}
            className={({ isActive }) =>
              `nav-link d-flex align-items-center gap-3 rounded-3 py-2 px-3 ${
                isActive ? "bg-primary text-white fw-semibold" : "text-white-50"
              }`
            }
          >
            <i className={`bi ${item.icon} fs-5`}></i>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-4">
        <button
          onClick={logout}
          className="btn btn-outline-light w-100 d-flex align-items-center gap-2 justify-content-center"
        >
          <i className="bi bi-box-arrow-right"></i>
          Logout
        </button>
      </div>
    </>
  );
}

export default function AdminStaff() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    position: "Court Attendant",
    status: "Active",
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    const storedStaff = localStorage.getItem("staff");

    if (storedStaff) {
      try {
        setStaff(JSON.parse(storedStaff));
      } catch {
        setStaff(initialStaff);
      }
    } else {
      setStaff(initialStaff);
      localStorage.setItem("staff", JSON.stringify(initialStaff));
    }
  }, []);

  const saveStaff = (updatedStaff) => {
    setStaff(updatedStaff);
    localStorage.setItem("staff", JSON.stringify(updatedStaff));
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  const filteredStaff = useMemo(() => {
    return staff.filter((member) => {
      const matchesSearch =
        member.name.toLowerCase().includes(search.toLowerCase()) ||
        member.email.toLowerCase().includes(search.toLowerCase()) ||
        member.phone.includes(search);

      const matchesStatus =
        statusFilter === "All" || member.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [staff, search, statusFilter]);

  const activeCount = staff.filter(
    (member) => member.status === "Active"
  ).length;

  const inactiveCount = staff.filter(
    (member) => member.status === "Inactive"
  ).length;

  const openAddModal = () => {
    setEditingStaff(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (member) => {
    setEditingStaff(member);
    setForm({
      name: member.name,
      email: member.email,
      phone: member.phone,
      position: member.position,
      status: member.status,
    });
    setShowModal(true);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      alert("Please complete all required fields.");
      return;
    }

    const duplicateEmail = staff.some(
      (member) =>
        member.email.toLowerCase() === form.email.toLowerCase() &&
        member.id !== editingStaff?.id
    );

    if (duplicateEmail) {
      alert("This email address is already registered.");
      return;
    }

    if (editingStaff) {
      const updatedStaff = staff.map((member) =>
        member.id === editingStaff.id ? { ...member, ...form } : member
      );

      saveStaff(updatedStaff);
    } else {
      const newStaff = {
        id: Date.now(),
        ...form,
        dateAdded: new Date().toISOString().split("T")[0],
      };

      saveStaff([...staff, newStaff]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingStaff(null);
  };

  const toggleStatus = (member) => {
    const updatedStaff = staff.map((item) =>
      item.id === member.id
        ? {
            ...item,
            status: item.status === "Active" ? "Inactive" : "Active",
          }
        : item
    );

    saveStaff(updatedStaff);
  };

  const deleteStaff = (member) => {
    if (window.confirm(`Are you sure you want to delete ${member.name}?`)) {
      saveStaff(staff.filter((item) => item.id !== member.id));
    }
  };

  const notificationCount =
    JSON.parse(localStorage.getItem("reservations") || "[]").filter(
      (reservation) => ["pending", "Pending"].includes(reservation.status)
    ).length +
    JSON.parse(localStorage.getItem("payments") || "[]").filter((payment) =>
      ["pending", "Pending", "For Verification"].includes(payment.status)
    ).length;

  return (
    <div className="d-flex min-vh-100 bg-light">
      {sidebarOpen && (
        <div
          className="d-lg-none position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
          style={{ zIndex: 1040 }}
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <aside
        className="d-none d-lg-flex flex-column bg-dark text-white flex-shrink-0 p-3"
        style={{ width: "260px", minHeight: "100vh" }}
      >
        <Sidebar
          user={user}
          logout={logout}
          closeSidebar={() => setSidebarOpen(false)}
        />
      </aside>

      {sidebarOpen && (
        <aside
          className="d-flex d-lg-none flex-column bg-dark text-white position-fixed top-0 start-0 h-100 p-3"
          style={{
            width: "270px",
            zIndex: 1050,
            overflowY: "auto",
          }}
        >
          <Sidebar
            user={user}
            logout={logout}
            closeSidebar={() => setSidebarOpen(false)}
          />
        </aside>
      )}

      <main className="flex-grow-1 overflow-hidden">
        <header className="bg-white border-bottom px-3 px-md-4 py-3">
          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-3">
              <button
                className="btn btn-primary"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <i className="bi bi-list fs-5"></i>
              </button>

              <div>
                <h5 className="fw-bold mb-0">Staff Management</h5>
                <small className="text-muted">
                  Manage your OTA Pickleball staff members
                </small>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Link
                to="/admin/notifications"
                className="btn btn-light position-relative"
              >
                <i className="bi bi-bell fs-5"></i>
                {notificationCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {notificationCount}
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
                    {user?.name || "Admin"}
                  </span>
                </button>

                <ul className="dropdown-menu dropdown-menu-end shadow">
                  <li>
                    <Link className="dropdown-item" to="/admin/profile">
                      <i className="bi bi-person me-2"></i>
                      My Profile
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

        <div className="p-3 p-md-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
            <div>
              <h4 className="fw-bold mb-1">Staff Members</h4>
              <p className="text-muted mb-0">
                Add, update, and manage your staff accounts.
              </p>
            </div>

            <button className="btn btn-primary" onClick={openAddModal}>
              <i className="bi bi-person-plus-fill me-2"></i>
              Add Staff
            </button>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="bg-primary bg-opacity-10 text-primary rounded-3 p-3">
                    <i className="bi bi-people-fill fs-4"></i>
                  </div>
                  <div>
                    <small className="text-muted">Total Staff</small>
                    <h4 className="fw-bold mb-0">{staff.length}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="bg-success bg-opacity-10 text-success rounded-3 p-3">
                    <i className="bi bi-person-check-fill fs-4"></i>
                  </div>
                  <div>
                    <small className="text-muted">Active Staff</small>
                    <h4 className="fw-bold mb-0">{activeCount}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="bg-secondary bg-opacity-10 text-secondary rounded-3 p-3">
                    <i className="bi bi-person-dash-fill fs-4"></i>
                  </div>
                  <div>
                    <small className="text-muted">Inactive Staff</small>
                    <h4 className="fw-bold mb-0">{inactiveCount}</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-body p-3 p-md-4">
              <div className="row g-3 mb-4">
                <div className="col-md-8">
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <i className="bi bi-search"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search staff name, email, or phone..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="col-md-4">
                  <select
                    className="form-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="All">All Staff</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="table-responsive">
                <table className="table align-middle table-hover">
                  <thead className="table-light">
                    <tr>
                      <th>Staff Member</th>
                      <th>Contact Information</th>
                      <th>Position</th>
                      <th>Date Added</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredStaff.length > 0 ? (
                      filteredStaff.map((member) => (
                        <tr key={member.id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <div
                                className="rounded-circle bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center fw-bold"
                                style={{ width: 40, height: 40 }}
                              >
                                {member.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="fw-semibold">{member.name}</div>
                                <small className="text-muted">
                                  Staff ID: {member.id}
                                </small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <div>{member.email}</div>
                            <small className="text-muted">{member.phone}</small>
                          </td>

                          <td>{member.position}</td>

                          <td>
                            {member.dateAdded
                              ? new Date(
                                  member.dateAdded + "T00:00:00"
                                ).toLocaleDateString("en-PH")
                              : "—"}
                          </td>

                          <td>
                            <span
                              className={`badge ${
                                member.status === "Active"
                                  ? "bg-success"
                                  : "bg-secondary"
                              }`}
                            >
                              {member.status}
                            </span>
                          </td>

                          <td className="text-end">
                            <div className="dropdown">
                              <button
                                className="btn btn-light btn-sm"
                                data-bs-toggle="dropdown"
                              >
                                <i className="bi bi-three-dots-vertical"></i>
                              </button>

                              <ul className="dropdown-menu dropdown-menu-end">
                                <li>
                                  <button
                                    className="dropdown-item"
                                    onClick={() => openEditModal(member)}
                                  >
                                    <i className="bi bi-pencil me-2"></i>
                                    Edit Staff
                                  </button>
                                </li>
                                <li>
                                  <button
                                    className="dropdown-item"
                                    onClick={() => toggleStatus(member)}
                                  >
                                    <i
                                      className={`bi ${
                                        member.status === "Active"
                                          ? "bi-person-dash"
                                          : "bi-person-check"
                                      } me-2`}
                                    ></i>
                                    {member.status === "Active"
                                      ? "Deactivate"
                                      : "Activate"}
                                  </button>
                                </li>
                                <li>
                                  <hr className="dropdown-divider" />
                                </li>
                                <li>
                                  <button
                                    className="dropdown-item text-danger"
                                    onClick={() => deleteStaff(member)}
                                  >
                                    <i className="bi bi-trash me-2"></i>
                                    Delete
                                  </button>
                                </li>
                              </ul>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center py-5">
                          <i className="bi bi-people fs-1 text-muted"></i>
                          <h6 className="fw-bold mt-3">No staff found</h6>
                          <p className="text-muted mb-0">
                            Try another search or add a new staff member.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="text-muted small mt-3">
                Showing {filteredStaff.length} of {staff.length} staff members
              </div>
            </div>
          </div>
        </div>
      </main>

      {showModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1060 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow">
              <form onSubmit={handleSubmit}>
                <div className="modal-header">
                  <div>
                    <h5 className="modal-title fw-bold">
                      {editingStaff ? "Edit Staff Member" : "Add Staff Member"}
                    </h5>
                    <small className="text-muted">
                      Enter the staff member's information below.
                    </small>
                  </div>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>

                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Enter full name"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        className="form-control"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="Enter email address"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        className="form-control"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="Enter phone number"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Position</label>
                      <select
                        className="form-select"
                        name="position"
                        value={form.position}
                        onChange={handleChange}
                      >
                        <option value="Court Attendant">Court Attendant</option>
                        <option value="Receptionist">Receptionist</option>
                        <option value="Cashier">Cashier</option>
                        <option value="Court Manager">Court Manager</option>
                        <option value="Maintenance Staff">
                          Maintenance Staff
                        </option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Account Status
                      </label>
                      <select
                        className="form-select"
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <i className="bi bi-check-circle me-2"></i>
                    {editingStaff ? "Update Staff" : "Save Staff"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
