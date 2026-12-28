import { useNavigate } from "react-router-dom";

export default function CustomerAlerts() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const reservations = JSON.parse(localStorage.getItem("reservations") || "[]");

  const payments = JSON.parse(localStorage.getItem("payments") || "[]");

  const customerReservations = reservations.filter(
    (booking) =>
      booking.customer_name === user.name || booking.customer_id === user.id
  );

  const notifications = [];

  customerReservations.forEach((booking) => {
    const payment = payments.find((item) => item.booking_id === booking.id);

    const paymentStatus =
      booking.payment_status || payment?.payment_status || "Pending";

    const bookingStatus = booking.booking_status || "Pending";

    if (paymentStatus === "Pending Verification") {
      notifications.push({
        id: `payment-${booking.id}`,
        title: "Payment Submitted",
        message: `Your payment for ${booking.court_name} has been submitted and is waiting for administrator verification.`,
        date: payment?.submitted_at,
        icon: "bi-hourglass-split",
        color: "warning",
        status: "Pending Verification",
      });
    }

    if (paymentStatus === "Verified" || paymentStatus === "Paid") {
      notifications.push({
        id: `verified-${booking.id}`,
        title: "Payment Verified",
        message: `Your payment for ${booking.court_name} has been successfully verified.`,
        date: payment?.submitted_at,
        icon: "bi-check-circle",
        color: "success",
        status: "Verified",
      });
    }

    if (paymentStatus === "Rejected") {
      notifications.push({
        id: `rejected-${booking.id}`,
        title: "Payment Rejected",
        message: `Your payment for ${booking.court_name} was rejected. Please contact the administrator or submit a new payment.`,
        date: payment?.submitted_at,
        icon: "bi-x-circle",
        color: "danger",
        status: "Rejected",
      });
    }

    if (bookingStatus === "Confirmed") {
      notifications.push({
        id: `confirmed-${booking.id}`,
        title: "Reservation Confirmed",
        message: `Your reservation for ${booking.court_name} on ${booking.reservation_date} at ${booking.time} is confirmed.`,
        date: booking.updated_at || booking.reservation_date,
        icon: "bi-calendar-check",
        color: "success",
        status: "Confirmed",
      });
    }

    if (bookingStatus === "Cancelled") {
      notifications.push({
        id: `cancelled-${booking.id}`,
        title: "Reservation Cancelled",
        message: `Your reservation for ${booking.court_name} has been cancelled.`,
        date: booking.updated_at || booking.reservation_date,
        icon: "bi-calendar-x",
        color: "danger",
        status: "Cancelled",
      });
    }

    if (paymentStatus === "Pending" && bookingStatus === "Pending") {
      notifications.push({
        id: `pending-${booking.id}`,
        title: "Payment Required",
        message: `Your reservation for ${booking.court_name} is waiting for payment. Please submit your downpayment.`,
        date: booking.reservation_date,
        icon: "bi-wallet2",
        color: "warning",
        status: "Payment Required",
      });
    }
  });

  const sortedNotifications = notifications.sort(
    (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
  );

  const formatDate = (date) => {
    if (!date) return "Recently";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleString("en-PH", {
      dateStyle: "medium",
      timeStyle: "short",
    });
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

          <button onClick={handleLogout} className="btn btn-outline-dark">
            <i className="bi bi-box-arrow-right me-2"></i>
            Logout
          </button>
        </div>
      </div>

      {/* CONTENT */}
      <div className="container py-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h2 className="fw-bold mb-1">Alerts</h2>
            <p className="text-secondary mb-0">
              Hello, {user.name || "Customer"}! Here are your latest updates.
            </p>
          </div>

          <span className="badge bg-primary p-2">
            {notifications.length} Notifications
          </span>
        </div>

        {/* NOTIFICATIONS */}
        {sortedNotifications.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <i className="bi bi-bell-slash display-3 text-secondary"></i>

              <h5 className="fw-bold mt-3">No Notifications Yet</h5>

              <p className="text-secondary">
                Your booking and payment updates will appear here.
              </p>

              <button
                onClick={() => navigate("/customer/book")}
                className="btn btn-primary"
              >
                Book a Court
              </button>
            </div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {sortedNotifications.map((notification) => (
              <div className="card border-0 shadow-sm" key={notification.id}>
                <div className="card-body p-3 p-md-4">
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className={`rounded-circle bg-${notification.color} bg-opacity-10 text-${notification.color} d-flex align-items-center justify-content-center flex-shrink-0`}
                      style={{
                        width: "48px",
                        height: "48px",
                      }}
                    >
                      <i className={`bi ${notification.icon} fs-4`}></i>
                    </div>

                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between flex-wrap gap-2">
                        <h6 className="fw-bold mb-1">{notification.title}</h6>

                        <span
                          className={`badge bg-${notification.color} ${
                            notification.color === "warning" ? "text-dark" : ""
                          }`}
                        >
                          {notification.status}
                        </span>
                      </div>

                      <p className="text-secondary mb-2">
                        {notification.message}
                      </p>

                      <small className="text-secondary">
                        <i className="bi bi-clock me-1"></i>
                        {formatDate(notification.date)}
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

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
