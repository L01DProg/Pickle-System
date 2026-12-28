import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import court1 from "../assets/court1.jpg";
import court2 from "../assets/court2.jpg";
import pickleCourt from "../assets/Pickleball.jpeg";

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

const defaultCourts = [
  {
    id: 1,
    name: "Court 1",
    description: "Professional pickleball court with quality flooring.",
    price: 300,
    image: court1,
    status: "Available",
  },
  {
    id: 2,
    name: "Court 2",
    description: "Comfortable court suitable for recreational games.",
    price: 300,
    image: court2,
    status: "Available",
  },
];

const defaultBusiness = {
  introduction:
    "Welcome to OTA Pickleball Court! Enjoy playing pickleball with friends and family in a comfortable and welcoming environment.",
  heroImage: pickleCourt,
  gallery: "",
  facilities: "Parking, Restrooms, Waiting Area, Lighting",
  contact: "09XXXXXXXXX",
  facebook: "",
  address: "Enter your business address here",
  copyright: "© 2026 OTA Pickleball Court",
  privacy: "",
  terms: "",
};

const currency = (amount) =>
  Number(amount || 0).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });

export default function AdminCourts() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [courts, setCourts] = useState([]);
  const [business, setBusiness] = useState(defaultBusiness);
  const [showCourtModal, setShowCourtModal] = useState(false);
  const [editingCourt, setEditingCourt] = useState(null);

  const [courtForm, setCourtForm] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    status: "Available",
  });

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  useEffect(() => {
    try {
      const savedCourts = JSON.parse(localStorage.getItem("courts") || "null");

      const savedBusiness = JSON.parse(
        localStorage.getItem("courtBusiness") || "null"
      );

      if (Array.isArray(savedCourts)) {
        const updatedCourts = savedCourts.map((court, index) => ({
          ...court,
          image:
            court.image ||
            (court.id === 1
              ? court1
              : court.id === 2
              ? court2
              : defaultCourts[index]?.image || ""),
        }));

        setCourts(updatedCourts);
        localStorage.setItem("courts", JSON.stringify(updatedCourts));
      } else {
        setCourts(defaultCourts);
        localStorage.setItem("courts", JSON.stringify(defaultCourts));
      }

      if (savedBusiness) {
        setBusiness({
          ...defaultBusiness,
          ...savedBusiness,
        });
      } else {
        localStorage.setItem("courtBusiness", JSON.stringify(defaultBusiness));
      }
    } catch (error) {
      console.error("Error loading court information:", error);
      setCourts(defaultCourts);
    }
  }, []);

  const saveCourts = (updated) => {
    setCourts(updated);
    localStorage.setItem("courts", JSON.stringify(updated));
  };

  const saveBusiness = () => {
    localStorage.setItem("courtBusiness", JSON.stringify(business));
    alert("Business information saved successfully!");
  };

  const openAddCourt = () => {
    setEditingCourt(null);

    setCourtForm({
      name: "",
      description: "",
      price: "",
      image: "",
      status: "Available",
    });

    setShowCourtModal(true);
  };

  const openEditCourt = (court) => {
    setEditingCourt(court);

    setCourtForm({
      name: court.name || "",
      description: court.description || "",
      price: court.price ?? "",
      image: court.image || "",
      status: court.status || "Available",
    });

    setShowCourtModal(true);
  };

  const saveCourt = (e) => {
    e.preventDefault();

    if (
      !courtForm.name.trim() ||
      courtForm.price === "" ||
      !Number.isFinite(Number(courtForm.price)) ||
      Number(courtForm.price) < 0
    ) {
      alert("Please enter a valid court name and price.");
      return;
    }

    if (editingCourt) {
      const updated = courts.map((court) =>
        String(court.id) === String(editingCourt.id)
          ? {
              ...court,
              ...courtForm,
              name: courtForm.name.trim(),
              price: Number(courtForm.price),
            }
          : court
      );

      saveCourts(updated);
    } else {
      const newCourt = {
        id: Date.now(),
        ...courtForm,
        name: courtForm.name.trim(),
        price: Number(courtForm.price),
      };

      saveCourts([...courts, newCourt]);
    }

    setShowCourtModal(false);
  };

  const deleteCourt = (id) => {
    if (!window.confirm("Are you sure you want to delete this court?")) {
      return;
    }

    saveCourts(courts.filter((court) => String(court.id) !== String(id)));
  };

  const updateBusiness = (field, value) => {
    setBusiness((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const getImageStyle = (image) => ({
    backgroundImage: image ? `url("${image}")` : "none",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  });

  const galleryImages = business.gallery
    .split("\n")
    .map((image) => image.trim())
    .filter(Boolean);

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
                  <h5 className="fw-bold mb-0">Court Management</h5>
                  <small className="text-secondary d-none d-sm-block">
                    Manage your courts and public website information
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
            {/* PAGE TITLE */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <h4 className="fw-bold mb-1">Court Management</h4>
                <p className="text-secondary mb-0 small">
                  Manage your courts, pricing, facilities, and website
                  information.
                </p>
              </div>

              <button className="btn btn-primary" onClick={openAddCourt}>
                <i className="bi bi-plus-lg me-2"></i>
                Add Court
              </button>
            </div>

            {/* HERO SECTION */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white p-3">
                <h5 className="fw-bold mb-0">
                  <i className="bi bi-image text-primary me-2"></i>
                  Main Court Hero Section
                </h5>
              </div>

              <div className="card-body">
                <div
                  className="rounded border bg-light d-flex align-items-center justify-content-center text-center"
                  style={{
                    ...getImageStyle(business.heroImage),
                    minHeight: "220px",
                  }}
                >
                  {!business.heroImage && (
                    <div className="text-muted">
                      <i className="bi bi-image display-4"></i>
                      <p className="mb-0 mt-2">
                        Main Pickleball Court Hero Image
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* BOOK NOW PREVIEW */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body p-4 text-center">
                <h5 className="fw-bold mb-3">Customer Booking Button</h5>

                <button type="button" className="btn btn-dark btn-lg w-100">
                  <i className="bi bi-calendar-check me-2"></i>
                  BOOK NOW
                </button>

                <small className="text-muted d-block mt-2">
                  Preview of the booking button shown on the customer page.
                </small>
              </div>
            </div>

            {/* BUSINESS INTRODUCTION */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white p-3">
                <h5 className="fw-bold mb-0">Business Introduction</h5>
              </div>

              <div className="card-body">
                <textarea
                  className="form-control"
                  rows="4"
                  value={business.introduction}
                  onChange={(e) =>
                    updateBusiness("introduction", e.target.value)
                  }
                />
              </div>
            </div>

            {/* COURT AVAILABILITY INFORMATION */}
            <div className="alert alert-info border-0 shadow-sm mb-4">
              <i className="bi bi-info-circle me-2"></i>
              Customers can view open and reserved schedules for each court
              without messaging first. Open daily from 7 AM to 10 PM.
            </div>

            {/* COURT CARDS */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Manage Courts</h5>

              <span className="badge bg-primary">{courts.length} Courts</span>
            </div>

            <div className="row g-3 mb-4">
              {courts.length === 0 ? (
                <div className="col-12">
                  <div className="card border-0 shadow-sm text-center p-5">
                    <i className="bi bi-dribbble display-4 text-muted"></i>
                    <h5 className="fw-bold mt-3">No courts available</h5>
                    <p className="text-muted">
                      Add your first pickleball court.
                    </p>

                    <button
                      className="btn btn-primary mx-auto"
                      onClick={openAddCourt}
                    >
                      Add Court
                    </button>
                  </div>
                </div>
              ) : (
                courts.map((court) => (
                  <div className="col-12 col-md-6" key={court.id}>
                    <div className="card border-0 shadow-sm h-100">
                      <div
                        className="bg-light d-flex align-items-center justify-content-center"
                        style={{
                          ...getImageStyle(court.image),
                          height: "220px",
                        }}
                      >
                        {!court.image && (
                          <div className="text-center text-muted">
                            <i className="bi bi-dribbble display-3"></i>
                            <p className="mb-0 mt-2">{court.name}</p>
                          </div>
                        )}
                      </div>

                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-start gap-2">
                          <div>
                            <h5 className="fw-bold mb-1">{court.name}</h5>

                            <p className="text-muted small mb-2">
                              {court.description || "No description provided."}
                            </p>
                          </div>

                          <span
                            className={`badge ${
                              court.status === "Available"
                                ? "bg-success"
                                : "bg-danger"
                            }`}
                          >
                            {court.status}
                          </span>
                        </div>

                        <h5 className="text-primary fw-bold mt-2">
                          {currency(court.price)}
                          <small className="text-muted fs-6 fw-normal">
                            {" "}
                            / hour
                          </small>
                        </h5>

                        <hr />

                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-outline-primary btn-sm flex-grow-1"
                            onClick={() => openEditCourt(court)}
                          >
                            <i className="bi bi-pencil me-1"></i>
                            Edit Court
                          </button>

                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => deleteCourt(court.id)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* GALLERY AND FACILITIES */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-lg-6">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-header bg-white p-3">
                    <h5 className="fw-bold mb-0">
                      <i className="bi bi-images text-primary me-2"></i>
                      Court Gallery
                    </h5>
                  </div>

                  <div className="card-body">
                    <textarea
                      className="form-control"
                      rows="4"
                      value={business.gallery}
                      onChange={(e) =>
                        updateBusiness("gallery", e.target.value)
                      }
                      placeholder="Enter gallery image URLs, one URL per line."
                    />

                    <small className="text-muted">
                      Add image URLs for your court gallery.
                    </small>

                    {galleryImages.length > 0 && (
                      <div className="row g-2 mt-2">
                        {galleryImages.map((image, index) => (
                          <div className="col-6" key={index}>
                            <img
                              src={image}
                              alt={`Court gallery ${index + 1}`}
                              className="img-fluid rounded border"
                              style={{
                                width: "100%",
                                height: "120px",
                                objectFit: "cover",
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-12 col-lg-6">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-header bg-white p-3">
                    <h5 className="fw-bold mb-0">
                      <i className="bi bi-stars text-primary me-2"></i>
                      Court Facilities
                    </h5>
                  </div>

                  <div className="card-body">
                    <textarea
                      className="form-control"
                      rows="4"
                      value={business.facilities}
                      onChange={(e) =>
                        updateBusiness("facilities", e.target.value)
                      }
                      placeholder="Enter available facilities."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* CONTACT INFORMATION */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white p-3">
                <h5 className="fw-bold mb-0">
                  <i className="bi bi-telephone text-primary me-2"></i>
                  Business Contact Information
                </h5>
              </div>

              <div className="card-body">
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold">
                      Contact Number
                    </label>

                    <input
                      className="form-control"
                      value={business.contact}
                      onChange={(e) =>
                        updateBusiness("contact", e.target.value)
                      }
                      placeholder="09XXXXXXXXX"
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold">
                      Facebook Page Link
                    </label>

                    <input
                      className="form-control"
                      value={business.facebook}
                      onChange={(e) =>
                        updateBusiness("facebook", e.target.value)
                      }
                      placeholder="https://facebook.com/yourpage"
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold">
                      Business Address
                    </label>

                    <textarea
                      className="form-control"
                      rows="2"
                      value={business.address}
                      onChange={(e) =>
                        updateBusiness("address", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* FOOTER INFORMATION */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white p-3">
                <h5 className="fw-bold mb-0">Website Footer Information</h5>
              </div>

              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Copyright Text
                  </label>

                  <input
                    className="form-control"
                    value={business.copyright}
                    onChange={(e) =>
                      updateBusiness("copyright", e.target.value)
                    }
                  />
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
                      Privacy Policy Link
                    </label>

                    <input
                      className="form-control"
                      value={business.privacy}
                      onChange={(e) =>
                        updateBusiness("privacy", e.target.value)
                      }
                      placeholder="https://..."
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
                      Terms and Conditions Link
                    </label>

                    <input
                      className="form-control"
                      value={business.terms}
                      onChange={(e) => updateBusiness("terms", e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SAVE WEBSITE INFORMATION */}
            <div className="d-flex justify-content-end mb-4">
              <button className="btn btn-primary btn-lg" onClick={saveBusiness}>
                <i className="bi bi-save me-2"></i>
                Save Website Information
              </button>
            </div>

            <div className="text-center text-secondary small py-3">
              © {new Date().getFullYear()} OTA Pickleball Court Management
              System
            </div>
          </div>
        </main>
      </div>

      {/* ADD / EDIT COURT MODAL */}
      {showCourtModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{
            backgroundColor: "rgba(0,0,0,0.5)",
            zIndex: 1100,
          }}
          onClick={() => setShowCourtModal(false)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              className="modal-content border-0 shadow"
              onSubmit={saveCourt}
            >
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {editingCourt ? "Edit Court" : "Add New Court"}
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowCourtModal(false)}
                ></button>
              </div>

              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold">Court Name</label>

                  <input
                    className="form-control"
                    value={courtForm.name}
                    onChange={(e) =>
                      setCourtForm({
                        ...courtForm,
                        name: e.target.value,
                      })
                    }
                    placeholder="Example: Court 1"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Court Description
                  </label>

                  <textarea
                    className="form-control"
                    rows="3"
                    value={courtForm.description}
                    onChange={(e) =>
                      setCourtForm({
                        ...courtForm,
                        description: e.target.value,
                      })
                    }
                    placeholder="Describe this court."
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Hourly Price (PHP)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="form-control"
                    value={courtForm.price}
                    onChange={(e) =>
                      setCourtForm({
                        ...courtForm,
                        price: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Court Image</label>

                  <input
                    className="form-control"
                    value={courtForm.image}
                    onChange={(e) =>
                      setCourtForm({
                        ...courtForm,
                        image: e.target.value,
                      })
                    }
                    placeholder="Paste image URL here"
                  />
                </div>

                <div>
                  <label className="form-label fw-semibold">Status</label>

                  <select
                    className="form-select"
                    value={courtForm.status}
                    onChange={(e) =>
                      setCourtForm({
                        ...courtForm,
                        status: e.target.value,
                      })
                    }
                  >
                    <option value="Available">Available</option>
                    <option value="Unavailable">Unavailable</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => setShowCourtModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-save me-1"></i>
                  Save Court
                </button>
              </div>
            </form>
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

      {/* USER INFORMATION */}
      <div className="bg-white bg-opacity-10 rounded-3 p-3 mb-4">
        <div className="d-flex align-items-center gap-2">
          <div className="bg-primary rounded-circle p-2">
            <i className="bi bi-person-fill text-white fs-5"></i>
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

        <div className="text-center text-white-50 mt-3">
          <small>OTA Management System</small>
        </div>
      </div>
    </div>
  );
}
