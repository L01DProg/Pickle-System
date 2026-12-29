import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";

import court1Image from "../assets/court1.jpg";
import court2Image from "../assets/court2.jpg";

export default function BookCourt() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const today = new Date();

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 7);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedCourt, setSelectedCourt] = useState(1);
  const [selectedDate, setSelectedDate] = useState(formatDate(today));
  const [selectedSlot, setSelectedSlot] = useState("");

  const [customerName, setCustomerName] = useState(user.name || "");
  const [customerContact, setCustomerContact] = useState(
    user.phone || user.phone_number || ""
  );

  const [error, setError] = useState("");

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

  const courts = [
    { id: 1, name: "Court 1", image: court1Image },
    { id: 2, name: "Court 2", image: court2Image },
  ];

  const timeSlots = [
    { time: "4–5 PM", value: "16:00", status: "Available" },
    { time: "5–6 PM", value: "17:00", status: "Available" },
    { time: "6–7 PM", value: "18:00", status: "Available" },
    { time: "7–8 PM", value: "19:00", status: "Reserved" },
    { time: "8–9 PM", value: "20:00", status: "Pending" },
    { time: "9–10 PM", value: "21:00", status: "Reserved" },
  ];

  const selectedDateObject = new Date(`${selectedDate}T00:00:00`);
  const day = selectedDateObject.getDay();
  const isWeekend = day === 0 || day === 6;

  const selectedSlotObject = timeSlots.find(
    (slot) => slot.value === selectedSlot
  );

  const isEvening = selectedSlotObject
    ? Number(selectedSlotObject.value.split(":")[0]) >= 18
    : false;

  const hourlyRate = isWeekend || isEvening ? 250 : 200;
  const totalAmount = selectedSlot ? hourlyRate : 0;
  const downpayment = totalAmount * 0.5;

  const selectedCourtData = courts.find((court) => court.id === selectedCourt);

  const handleDateChange = (value) => {
    setSelectedDate(value);
    setSelectedSlot("");
    setError("");
  };

  const handleBooking = () => {
    setError("");

    if (!customerName.trim() || !customerContact.trim()) {
      setError("Please complete your customer information.");
      return;
    }

    if (!selectedDate || !selectedSlot) {
      setError("Please select a reservation date and time slot.");
      return;
    }

    if (!/^[0-9+\-\s]{7,15}$/.test(customerContact.trim())) {
      setError("Please enter a valid contact number.");
      return;
    }

    const booking = {
      id: Date.now(),
      booking_reference: `OTA-${Date.now()}`,
      customer_name: customerName.trim(),
      customer_contact: customerContact.trim(),
      court_id: selectedCourt,
      court_name: `Court ${selectedCourt}`,
      reservation_date: selectedDate,
      time: selectedSlotObject.time,
      start_time: selectedSlot,
      total_amount: totalAmount,
      downpayment: downpayment,
      payment_status: "Pending",
      booking_status: "Pending",
    };

    const existingBookings = JSON.parse(
      localStorage.getItem("reservations") || "[]"
    );

    localStorage.setItem(
      "reservations",
      JSON.stringify([...existingBookings, booking])
    );

    localStorage.setItem("pendingPayment", JSON.stringify(booking));

    navigate("/customer/payment-instructions", {
      state: { booking },
    });
  };

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      <div className="d-flex min-vh-100">
        {/* SIDEBAR */}
        {sidebarOpen && (
          <>
            {/* DESKTOP SIDEBAR */}
            <aside
              className="d-none d-lg-flex flex-column bg-dark text-white flex-shrink-0 p-4"
              style={{ width: "260px" }}
            >
              <Sidebar user={user} menuItems={menuItems} />
            </aside>

            {/* MOBILE SIDEBAR */}
            <div
              className="d-lg-none position-fixed top-0 start-0 bottom-0 bg-dark text-white p-4 overflow-auto"
              style={{ width: "270px", zIndex: 1050 }}
            >
              <Sidebar
                user={user}
                menuItems={menuItems}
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
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  aria-label="Toggle sidebar"
                  title="Show or hide sidebar"
                >
                  <i className="bi bi-list fs-5"></i>
                </button>

                <div>
                  <h5 className="fw-bold mb-0">Book a Court</h5>
                  <small className="text-secondary d-none d-sm-block">
                    Select your court, date, and available time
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
                        onClick={() => {
                          localStorage.removeItem("user");
                          localStorage.removeItem("role");
                          localStorage.removeItem("token");
                          navigate("/");
                        }}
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

          {/* BOOKING CONTENT */}
          <div className="container py-4">
            <h2 className="fw-bold mb-3">Court Availability</h2>

            {/* COURT SELECTION */}
            <div className="row g-2 mb-3">
              {courts.map((court) => (
                <div className="col-6" key={court.id}>
                  <button
                    onClick={() => {
                      setSelectedCourt(court.id);
                      setSelectedSlot("");
                    }}
                    className={`btn w-100 text-start fs-5 border border-2 ${
                      selectedCourt === court.id
                        ? "btn-outline-primary border-primary"
                        : "bg-white border-secondary"
                    }`}
                  >
                    {court.name}
                  </button>
                </div>
              ))}
            </div>

            {/* COURT IMAGE */}
            <div className="mb-3">
              <img
                src={selectedCourtData.image}
                alt={`Court ${selectedCourt}`}
                className="img-fluid w-100 rounded border"
                style={{
                  height: "250px",
                  objectFit: "contain",
                }}
              />
            </div>

            {/* COURT DESCRIPTION */}
            <div className="card border-secondary mb-3">
              <div className="card-body">
                <h5 className="fw-bold mb-2">Court {selectedCourt}</h5>

                <p className="mb-1">
                  {selectedCourt === 1
                    ? "Indoor pickleball court suitable for recreational and competitive games."
                    : "Pickleball court suitable for practice, training, and recreational games."}
                </p>

                <p className="text-secondary mb-0">
                  Pricing: ₱200/hr weekday mornings, ₱250/hr evenings and
                  weekends.
                </p>
              </div>
            </div>

            {/* DATE SELECTION */}
            <div className="card border-secondary mb-3">
              <div className="card-body">
                <label className="form-label fw-semibold fs-5">
                  Reservation Date
                </label>

                <input
                  type="date"
                  className="form-control form-control-lg"
                  value={selectedDate}
                  min={formatDate(today)}
                  max={formatDate(maxDate)}
                  onChange={(e) => handleDateChange(e.target.value)}
                />

                <small className="text-secondary d-block mt-2">
                  Today up to 7 days ahead
                </small>

                <small className="text-secondary">Open daily 7 AM–10 PM</small>
              </div>
            </div>

            {/* TIME SLOTS */}
            <div className="mb-3">
              <p className="text-secondary mb-3">
                Time slots – Hourly slots · 1 hour per booking
              </p>

              <div className="row g-2">
                {timeSlots.map((slot) => {
                  const isSelected = selectedSlot === slot.value;
                  const unavailable = slot.status !== "Available";

                  return (
                    <div className="col-6 col-md-4" key={slot.value}>
                      <button
                        disabled={unavailable}
                        onClick={() => {
                          setSelectedSlot(slot.value);
                          setError("");
                        }}
                        className={`btn w-100 text-start border border-2 ${
                          isSelected
                            ? "btn-primary border-primary"
                            : slot.status === "Reserved"
                            ? "btn-secondary text-dark"
                            : slot.status === "Pending"
                            ? "btn-outline-secondary"
                            : "bg-white border-secondary"
                        }`}
                        style={{
                          minHeight: "65px",
                          borderStyle:
                            slot.status === "Pending" ? "dashed" : "solid",
                          opacity: unavailable ? 0.75 : 1,
                        }}
                      >
                        <span className="d-block">{slot.time}</span>
                        <small>{isSelected ? "Selected" : slot.status}</small>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AVAILABILITY LEGEND */}
            <div className="card border-secondary mb-3">
              <div className="card-body">
                <h6 className="fw-bold mb-3">Availability Legend</h6>

                <div className="d-flex flex-wrap gap-3">
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="bg-white border border-secondary rounded"
                      style={{ width: 20, height: 20 }}
                    ></span>
                    <small>Available</small>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="bg-primary rounded"
                      style={{ width: 20, height: 20 }}
                    ></span>
                    <small>Selected</small>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="bg-secondary rounded"
                      style={{ width: 20, height: 20 }}
                    ></span>
                    <small>Reserved</small>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="border border-secondary rounded"
                      style={{
                        width: 20,
                        height: 20,
                        borderStyle: "dashed",
                      }}
                    ></span>
                    <small>Pending</small>
                  </div>
                </div>
              </div>
            </div>

            {/* CUSTOMER INFORMATION */}
            <div className="card border-secondary mb-3">
              <div className="card-body">
                <h5 className="fw-bold mb-3">Customer Information</h5>

                <div className="mb-3">
                  <label className="form-label">Customer Full Name</label>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter your full name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Customer Contact Number</label>

                  <input
                    type="tel"
                    className="form-control"
                    placeholder="Enter your contact number"
                    value={customerContact}
                    onChange={(e) => setCustomerContact(e.target.value)}
                  />
                </div>

                <hr />

                {/* BOOKING SUMMARY */}
                <h5 className="fw-bold mb-3">Booking Summary</h5>

                <div className="d-flex justify-content-between mb-2">
                  <span>Selected Court</span>
                  <strong>Court {selectedCourt}</strong>
                </div>

                <div className="d-flex justify-content-between mb-2">
                  <span>Reservation Date</span>
                  <strong>{selectedDate || "Not selected"}</strong>
                </div>

                <div className="d-flex justify-content-between mb-2">
                  <span>Time</span>
                  <strong>{selectedSlotObject?.time || "Not selected"}</strong>
                </div>

                <div className="d-flex justify-content-between mb-2">
                  <span>Hourly Rate</span>
                  <strong>₱{hourlyRate.toFixed(2)}</strong>
                </div>

                <hr />

                <div className="d-flex justify-content-between mb-2">
                  <span>Total Booking Amount</span>
                  <strong className="fs-5">₱{totalAmount.toFixed(2)}</strong>
                </div>

                <div className="d-flex justify-content-between mb-3">
                  <span>Required Downpayment (50%)</span>
                  <strong className="text-primary fs-5">
                    ₱{downpayment.toFixed(2)}
                  </strong>
                </div>

                {/* RESERVATION POLICY */}
                <div className="alert alert-info mb-0">
                  <h6 className="fw-bold">
                    <i className="bi bi-info-circle me-2"></i>
                    Reservation Policy
                  </h6>

                  <small>
                    A downpayment of at least 50% of the total booking amount is
                    required. Your reservation is subject to availability and
                    confirmation by the administrator.
                  </small>
                </div>
              </div>
            </div>

            {/* ERROR MESSAGE */}
            {error && <div className="alert alert-danger">{error}</div>}

            {/* CONFIRM RESERVATION */}
            <button
              onClick={handleBooking}
              className="btn btn-primary btn-lg w-100 fw-semibold mb-3"
            >
              <i className="bi bi-calendar-check me-2"></i>
              Confirm Reservation
            </button>

            <button
              onClick={() => navigate("/customer/dashboard")}
              className="btn btn-outline-secondary w-100 mb-4"
            >
              Back to Dashboard
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

function Sidebar({ user, menuItems, closeSidebar }) {
  const location = useLocation();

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
              {user.name || "Customer"}
            </div>
            <small className="text-white-50">Customer</small>
          </div>
        </div>
      </div>

      {/* NAVIGATION */}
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

      {/* LOGOUT */}
      <div className="border-top border-secondary pt-3 mt-3">
        <button
          className="btn btn-outline-light w-100"
          onClick={() => {
            localStorage.removeItem("user");
            localStorage.removeItem("role");
            localStorage.removeItem("token");
            window.location.href = "/";
          }}
        >
          <i className="bi bi-box-arrow-left me-2"></i>
          Logout
        </button>
      </div>
    </div>
  );
}
