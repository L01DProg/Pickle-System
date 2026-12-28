import { useState } from "react";
import { useNavigate } from "react-router-dom";

import court1Image from "../assets/court1.jpg";
import court2Image from "../assets/court2.jpg";

export default function BookCourt() {
  const navigate = useNavigate();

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

  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedCourt, setSelectedCourt] = useState(1);
  const [selectedDate, setSelectedDate] = useState(formatDate(today));
  const [selectedSlot, setSelectedSlot] = useState("");

  const [customerName, setCustomerName] = useState(user.name || "");
  const [customerContact, setCustomerContact] = useState(
    user.phone || user.phone_number || ""
  );

  const [error, setError] = useState("");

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
      {/* HEADER */}
      <div className="bg-white border-bottom px-3 px-md-4 py-3">
        <div className="d-flex justify-content-between align-items-center">
          <h4 className="fw-bold mb-0">
            OTA <span className="text-primary">PICKLEBALL</span>
          </h4>

          <button
            className="btn btn-outline-dark"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            Menu <i className="bi bi-list ms-1"></i>
          </button>
        </div>

        {menuOpen && (
          <nav className="nav flex-column gap-2 mt-3 border-top pt-3">
            <a href="/customer/dashboard" className="nav-link text-dark">
              <i className="bi bi-house me-2"></i>
              Home
            </a>

            <a href="/customer/book" className="nav-link text-primary">
              <i className="bi bi-calendar-plus me-2"></i>
              Book a Court
            </a>

            <a href="/customer/reservations" className="nav-link text-dark">
              <i className="bi bi-calendar-check me-2"></i>
              My Reservations
            </a>

            <a href="/customer/alerts" className="nav-link text-dark">
              <i className="bi bi-bell me-2"></i>
              Alerts
            </a>

            <a href="/customer/profile" className="nav-link text-dark">
              <i className="bi bi-person me-2"></i>
              Profile
            </a>
          </nav>
        )}
      </div>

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
            alt={`Court ${selectedCourt} `}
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
              Pricing: ₱200/hr weekday mornings, ₱250/hr evenings and weekends.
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
    </div>
  );
}
