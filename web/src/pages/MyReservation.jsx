import { useLocation, useNavigate } from "react-router-dom";

export default function MyReservations() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const allReservations = JSON.parse(
    localStorage.getItem("reservations") || "[]"
  );

  const allPayments = JSON.parse(localStorage.getItem("payments") || "[]");

  // Display reservations belonging to the logged-in customer
  const reservations = allReservations
    .filter(
      (booking) =>
        booking.customer_name === user.name || booking.customer_id === user.id
    )
    .sort(
      (a, b) => new Date(b.reservation_date) - new Date(a.reservation_date)
    );

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const getPayment = (bookingId) =>
    allPayments.find((payment) => payment.booking_id === bookingId);

  const getPaymentBadge = (status) => {
    switch (status) {
      case "Verified":
      case "Paid":
        return "bg-success";

      case "Pending Verification":
        return "bg-warning text-dark";

      case "Rejected":
        return "bg-danger";

      default:
        return "bg-secondary";
    }
  };

  const getReservationBadge = (status) => {
    switch (status) {
      case "Confirmed":
        return "bg-success";

      case "Cancelled":
        return "bg-danger";

      case "Pending":
        return "bg-warning text-dark";

      default:
        return "bg-secondary";
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      {/* HEADER */}
      <div className="bg-white border-bottom px-3 px-md-4 py-3">
        <div className="d-flex justify-content-between align-items-center">
          <h4 className="fw-bold mb-0">
            OTA <span className="text-primary">PICKLEBALL</span>
          </h4>

          <button className="btn btn-outline-dark" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-2"></i>
            Logout
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="container py-4">
        {/* PAGE TITLE */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h2 className="fw-bold mb-1">My Reservations</h2>

            <p className="text-secondary mb-0">
              Welcome, {user.name || "Customer"}! Manage your court bookings
              here.
            </p>
          </div>

          <button
            onClick={() => navigate("/customer/book")}
            className="btn btn-primary fw-semibold"
          >
            <i className="bi bi-plus-circle me-2"></i>
            Book a Court
          </button>
        </div>

        {/* SUCCESS MESSAGE */}
        {location.state?.message && (
          <div className="alert alert-success alert-dismissible fade show">
            <i className="bi bi-check-circle me-2"></i>
            {location.state.message}

            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="alert"
              aria-label="Close"
            ></button>
          </div>
        )}

        {/* RESERVATION STATISTICS */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-4">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-3">
                <i className="bi bi-calendar-check fs-3 text-primary"></i>

                <h3 className="fw-bold mt-2 mb-0">{reservations.length}</h3>

                <small className="text-secondary">Total Reservations</small>
              </div>
            </div>
          </div>

          <div className="col-6 col-md-4">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-3">
                <i className="bi bi-clock-history fs-3 text-warning"></i>

                <h3 className="fw-bold mt-2 mb-0">
                  {
                    reservations.filter(
                      (booking) => booking.booking_status === "Pending"
                    ).length
                  }
                </h3>

                <small className="text-secondary">Pending Reservations</small>
              </div>
            </div>
          </div>

          <div className="col-6 col-md-4">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-3">
                <i className="bi bi-check-circle fs-3 text-success"></i>

                <h3 className="fw-bold mt-2 mb-0">
                  {
                    reservations.filter(
                      (booking) =>
                        booking.payment_status === "Verified" ||
                        booking.payment_status === "Paid"
                    ).length
                  }
                </h3>

                <small className="text-secondary">Verified Payments</small>
              </div>
            </div>
          </div>
        </div>

        {/* RESERVATION LIST */}
        <h5 className="fw-bold mb-3">Reservation History</h5>

        {reservations.length === 0 ? (
          /* EMPTY STATE */
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <i className="bi bi-calendar-x display-3 text-secondary"></i>

              <h5 className="fw-bold mt-3">No Reservations Yet</h5>

              <p className="text-secondary">
                You haven't made any court reservations.
              </p>

              <button
                onClick={() => navigate("/customer/book")}
                className="btn btn-primary"
              >
                <i className="bi bi-plus-circle me-2"></i>
                Book Your First Court
              </button>
            </div>
          </div>
        ) : (
          <div className="row g-3">
            {reservations.map((booking) => {
              const payment = getPayment(booking.id);

              const paymentStatus =
                booking.payment_status || payment?.payment_status || "Pending";

              const reservationStatus = booking.booking_status || "Pending";

              return (
                <div className="col-12" key={booking.id}>
                  <div className="card border-0 shadow-sm">
                    <div className="card-body p-3 p-md-4">
                      {/* BOOKING HEADER */}
                      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                        <div>
                          <small className="text-secondary">
                            BOOKING REFERENCE
                          </small>

                          <h5 className="fw-bold mb-1">
                            {booking.booking_reference || booking.id}
                          </h5>
                        </div>

                        <span
                          className={`badge ${getReservationBadge(
                            reservationStatus
                          )} p-2`}
                        >
                          {reservationStatus}
                        </span>
                      </div>

                      <hr />

                      {/* BOOKING DETAILS */}
                      <div className="row g-3">
                        <div className="col-6 col-md-3">
                          <small className="text-secondary d-block">
                            Court
                          </small>

                          <strong>
                            <i className="bi bi-dribbble text-primary me-2"></i>
                            {booking.court_name}
                          </strong>
                        </div>

                        <div className="col-6 col-md-3">
                          <small className="text-secondary d-block">
                            Reservation Date
                          </small>

                          <strong>
                            <i className="bi bi-calendar-event text-primary me-2"></i>
                            {booking.reservation_date}
                          </strong>
                        </div>

                        <div className="col-6 col-md-3">
                          <small className="text-secondary d-block">Time</small>

                          <strong>
                            <i className="bi bi-clock text-primary me-2"></i>
                            {booking.time}
                          </strong>
                        </div>

                        <div className="col-6 col-md-3">
                          <small className="text-secondary d-block">
                            Duration
                          </small>

                          <strong>1 Hour</strong>
                        </div>
                      </div>

                      <hr />

                      {/* PAYMENT DETAILS */}
                      <div className="row g-3">
                        <div className="col-6 col-md-4">
                          <small className="text-secondary d-block">
                            Total Amount
                          </small>

                          <h5 className="fw-bold mb-0">
                            ₱{formatAmount(booking.total_amount)}
                          </h5>
                        </div>

                        <div className="col-6 col-md-4">
                          <small className="text-secondary d-block">
                            Downpayment
                          </small>

                          <h5 className="fw-bold text-primary mb-0">
                            ₱{formatAmount(booking.downpayment)}
                          </h5>
                        </div>

                        <div className="col-12 col-md-4">
                          <small className="text-secondary d-block mb-1">
                            Payment Status
                          </small>

                          <span
                            className={`badge ${getPaymentBadge(
                              paymentStatus
                            )} p-2`}
                          >
                            {paymentStatus}
                          </span>
                        </div>
                      </div>

                      {/* PAYMENT REFERENCE */}
                      {payment && (
                        <div className="alert alert-light border mt-3 mb-0">
                          <small className="text-secondary d-block">
                            GCash Reference Number
                          </small>

                          <strong>{payment.reference_number}</strong>
                        </div>
                      )}

                      {/* PAYMENT ACTION */}
                      {paymentStatus === "Pending" && (
                        <div className="mt-3">
                          <button
                            className="btn btn-primary"
                            onClick={() => {
                              localStorage.setItem(
                                "pendingPayment",
                                JSON.stringify(booking)
                              );

                              navigate("/customer/payment-instructions", {
                                state: { booking },
                              });
                            }}
                          >
                            <i className="bi bi-wallet2 me-2"></i>
                            Proceed to Payment
                          </button>
                        </div>
                      )}

                      {paymentStatus === "Pending Verification" && (
                        <div className="alert alert-warning mt-3 mb-0">
                          <i className="bi bi-hourglass-split me-2"></i>
                          Your payment is waiting for administrator
                          verification.
                        </div>
                      )}

                      {paymentStatus === "Verified" ||
                      paymentStatus === "Paid" ? (
                        <div className="alert alert-success mt-3 mb-0">
                          <i className="bi bi-check-circle me-2"></i>
                          Your payment has been verified.
                        </div>
                      ) : null}

                      {paymentStatus === "Rejected" && (
                        <div className="alert alert-danger mt-3 mb-0">
                          <i className="bi bi-x-circle me-2"></i>
                          Your payment was rejected. Please contact the
                          administrator.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* BACK TO DASHBOARD */}
        <button
          onClick={() => navigate("/customer/dashboard")}
          className="btn btn-outline-secondary w-100 mt-4 mb-4"
        >
          <i className="bi bi-arrow-left me-2"></i>
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
