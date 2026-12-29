import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";

export default function MyProfile() {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const loggedUser = JSON.parse(localStorage.getItem("user") || "null");

  const [name, setName] = useState(loggedUser?.name || "");
  const [phone, setPhone] = useState(loggedUser?.phone || "");
  const [email, setEmail] = useState(loggedUser?.email || "");
  const [error, setError] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !phone.trim() || !email.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!/^[0-9+\-\s]{7,15}$/.test(phone.trim())) {
      setError("Please enter a valid contact number.");
      return;
    }

    const updatedUser = {
      ...loggedUser,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      profileCompleted: true,
    };

    localStorage.setItem("user", JSON.stringify(updatedUser));

    navigate("/customer/dashboard", { replace: true });
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  const menuItems = [
    {
      name: "Home",
      icon: "bi-house-door",
      path: "/customer/dashboard",
    },
    {
      name: "Book a Court",
      icon: "bi-calendar-plus",
      path: "/customer/book",
    },
    {
      name: "My Reservations",
      icon: "bi-calendar-check",
      path: "/customer/reservations",
    },
    {
      name: "Alerts",
      icon: "bi-bell",
      path: "/customer/alerts",
    },
    {
      name: "Profile",
      icon: "bi-person",
      path: "/customer/profile",
    },
  ];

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
                user={loggedUser}
                menuItems={menuItems}
                handleLogout={handleLogout}
              />
            </aside>

            <div
              className="d-lg-none position-fixed top-0 start-0 bottom-0 bg-dark text-white p-4 overflow-auto"
              style={{ width: "270px", zIndex: 1050 }}
            >
              <Sidebar
                user={loggedUser}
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
                  <h5 className="fw-bold mb-0">My Profile</h5>
                  <small className="text-secondary d-none d-sm-block">
                    Manage your personal information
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
                      {loggedUser?.name || "Customer"}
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

          <div className="p-3 p-lg-5">
            <div className="mb-4">
              <h2 className="fw-bold">My Profile</h2>

              <p className="text-secondary">
                Complete your personal information to continue.
              </p>
            </div>

            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4 p-lg-5">
                <div className="mb-4">
                  <span className="badge bg-primary px-3 py-2">Customer</span>

                  <h5 className="fw-bold mt-3">Personal Information</h5>

                  <p className="text-secondary small">
                    Please provide your correct information.
                  </p>
                </div>

                {error && (
                  <div className="alert alert-danger">
                    <i className="bi bi-exclamation-circle me-2"></i>
                    {error}
                  </div>
                )}

                <form onSubmit={handleSave}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Full Name</label>

                    <input
                      type="text"
                      className="form-control form-control-lg"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Contact Number
                    </label>

                    <input
                      type="tel"
                      className="form-control form-control-lg"
                      placeholder="Enter your contact number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Email Address
                    </label>

                    <input
                      type="email"
                      className="form-control form-control-lg"
                      placeholder="Enter your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-lg w-100 fw-semibold"
                  >
                    <i className="bi bi-check-circle me-2"></i>
                    Save Changes
                  </button>
                </form>
              </div>
            </div>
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
            aria-label="Close sidebar"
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
              {user?.name || "Customer"}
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
