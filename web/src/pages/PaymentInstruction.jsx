import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import gcashQR from "../assets/gcash-qr.png";

export default function PaymentInstructions() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const booking =
    location.state?.booking ||
    JSON.parse(localStorage.getItem("pendingPayment") || "null");

  const [referenceNumber, setReferenceNumber] = useState("");
  const [paymentScreenshot, setPaymentScreenshot] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // REPLACE WITH YOUR ACTUAL GCASH DETAILS
  const gcashAccountName = "YOUR GCASH ACCOUNT NAME";
  const gcashNumber = "09XXXXXXXXX";

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const handleScreenshot = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must not exceed 5MB.");
      e.target.value = "";
      return;
    }

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setPaymentScreenshot(file);
    setPreview(URL.createObjectURL(file));
    setError("");
  };

  const handleSubmitPayment = () => {
    setError("");

    if (!referenceNumber.trim()) {
      setError("Please enter your GCash payment reference number.");
      return;
    }

    if (!paymentScreenshot) {
      setError("Please upload your GCash payment screenshot.");
      return;
    }

    if (!booking) {
      setError("Booking information is missing. Please book again.");
      return;
    }

    setSubmitting(true);

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const payment = {
          id: Date.now(),
          booking_id: booking.id,
          booking_reference: booking.booking_reference || `OTA-${booking.id}`,
          customer_name: user.name || booking.customer_name,
          reference_number: referenceNumber.trim(),
          screenshot: reader.result,
          screenshot_name: paymentScreenshot.name,
          amount_paid: Number(booking.downpayment || 0),
          payment_status: "Pending Verification",
          submitted_at: new Date().toISOString(),
        };

        const existingPayments = JSON.parse(
          localStorage.getItem("payments") || "[]"
        );

        localStorage.setItem(
          "payments",
          JSON.stringify([...existingPayments, payment])
        );

        const existingBookings = JSON.parse(
          localStorage.getItem("reservations") || "[]"
        );

        const updatedBookings = existingBookings.map((item) =>
          item.id === booking.id
            ? {
                ...item,
                payment_status: "Pending Verification",
                booking_status: "Pending",
                payment_reference: referenceNumber.trim(),
              }
            : item
        );

        localStorage.setItem("reservations", JSON.stringify(updatedBookings));

        localStorage.removeItem("pendingPayment");

        navigate("/customer/reservations", {
          state: {
            message:
              "Payment submitted successfully! Please wait for administrator verification.",
          },
        });
      } catch (err) {
        setError("Unable to save payment information. Please try again.");
      } finally {
        setSubmitting(false);
      }
    };

    reader.onerror = () => {
      setError("Unable to read your screenshot. Please try again.");
      setSubmitting(false);
    };

    reader.readAsDataURL(paymentScreenshot);
  };

  if (!booking) {
    return (
      <div className="container min-vh-100 d-flex align-items-center justify-content-center">
        <div className="card border-0 shadow-sm p-4 text-center">
          <i className="bi bi-exclamation-circle text-warning fs-1"></i>

          <h4 className="fw-bold mt-3">No Booking Found</h4>

          <p className="text-secondary">
            Please make a court reservation first.
          </p>

          <button
            className="btn btn-primary"
            onClick={() => navigate("/customer/book")}
          >
            Book a Court
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid min-vh-100 bg-light p-0">
      {/* HEADER */}
      <div className="bg-white border-bottom px-3 px-md-4 py-3">
        <div className="d-flex justify-content-between align-items-center">
          <h4 className="fw-bold mb-0">
            OTA <span className="text-primary">PICKLEBALL</span>
          </h4>

          <span className="text-secondary">Step 4 of 5</span>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="container py-4">
        <h2 className="fw-bold mb-3">Payment Instructions</h2>

        {/* BOOKING SUMMARY */}
        <div className="card border-secondary mb-3">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <h5 className="fw-bold mb-0">
                Booking Ref: {booking.booking_reference || booking.id}
              </h5>

              <span className="badge rounded-pill border border-secondary text-dark p-2">
                Reservation: Pending
              </span>
            </div>

            <div className="mt-2">
              <span className="badge rounded-pill border border-secondary text-dark p-2">
                Payment: Pending
              </span>
            </div>

            <hr />

            <p className="text-secondary mb-1">
              <strong>Customer:</strong>{" "}
              {booking.customer_name || user.name || "Customer"}
            </p>

            <p className="text-secondary mb-1">
              <strong>Court:</strong> {booking.court_name}
            </p>

            <p className="text-secondary mb-1">
              <strong>Date:</strong> {booking.reservation_date}
            </p>

            <p className="text-secondary mb-1">
              <strong>Time:</strong> {booking.time}
            </p>

            <p className="text-secondary mb-1">
              <strong>Duration:</strong> 1 hour
            </p>

            <p className="text-secondary mb-1">
              <strong>Total Booking Amount:</strong> ₱
              {formatAmount(booking.total_amount)}
            </p>

            <p className="text-secondary mb-0">
              <strong>Downpayment (50%):</strong> ₱
              {formatAmount(booking.downpayment)}
            </p>
          </div>
        </div>

        {/* GCASH PAYMENT */}
        <div className="card border-secondary mb-3">
          <div className="card-body">
            <h4 className="fw-bold mb-3">Pay via GCash</h4>

            {/* GCASH QR CODE IMAGE */}
            <div className="d-flex justify-content-center mb-3">
              <div
                className="border rounded bg-white p-2"
                style={{
                  width: "250px",
                  minHeight: "250px",
                }}
              >
                <img
                  src={gcashQR}
                  alt="OTA Pickleball GCash QR Code"
                  className="img-fluid w-100"
                  style={{
                    height: "auto",
                    maxHeight: "350px",
                    objectFit: "contain",
                  }}
                />
              </div>
            </div>

            {/* GCASH ACCOUNT NAME */}
            <div className="border border-2 rounded p-3 text-center mb-2 bg-light">
              <strong>{gcashAccountName}</strong>
            </div>

            {/* GCASH NUMBER */}
            <div className="border border-2 rounded p-3 text-center mb-3 bg-light">
              <strong>{gcashNumber}</strong>
            </div>

            {/* PAYMENT INSTRUCTIONS */}
            <div className="border border-2 rounded p-3 bg-light mb-3">
              <h6 className="fw-bold">
                <i className="bi bi-info-circle me-2"></i>
                Payment Instructions
              </h6>

              <ol className="mb-0">
                <li>Open your GCash application.</li>
                <li>Select Send Money or Scan QR.</li>
                <li>Scan the GCash QR code or enter the account number.</li>
                <li>
                  Send the required downpayment of{" "}
                  <strong>₱{formatAmount(booking.downpayment)}</strong>.
                </li>
                <li>Save a screenshot of your successful transaction.</li>
                <li>Enter your payment reference number below.</li>
                <li>Upload your payment screenshot and submit.</li>
              </ol>
            </div>

            {/* PAYMENT REFERENCE */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                GCash Payment Reference Number
              </label>

              <input
                type="text"
                className="form-control"
                placeholder="Enter payment reference number"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
              />
            </div>

            {/* UPLOAD SCREENSHOT */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Upload GCash Screenshot
              </label>

              <p className="text-secondary small">
                Upload a screenshot showing your payment reference number,
                amount, and transaction date.
              </p>

              <input
                type="file"
                accept="image/*"
                className="form-control"
                onChange={handleScreenshot}
              />

              <small className="text-secondary">Maximum file size: 5MB</small>
            </div>

            {/* SCREENSHOT PREVIEW */}
            {preview && (
              <div className="border rounded p-3 mb-3 bg-white">
                <h6 className="fw-bold mb-3">Payment Screenshot Preview</h6>

                <img
                  src={preview}
                  alt="GCash payment screenshot"
                  className="img-fluid rounded"
                  style={{
                    maxHeight: "350px",
                    width: "100%",
                    objectFit: "contain",
                  }}
                />

                <p className="text-secondary small mt-2 mb-0">
                  {paymentScreenshot?.name}
                </p>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger mt-2"
                  onClick={() => {
                    URL.revokeObjectURL(preview);
                    setPreview("");
                    setPaymentScreenshot(null);
                  }}
                >
                  <i className="bi bi-trash me-1"></i>
                  Remove Screenshot
                </button>
              </div>
            )}

            {/* ERROR MESSAGE */}
            {error && (
              <div className="alert alert-danger">
                <i className="bi bi-exclamation-circle me-2"></i>
                {error}
              </div>
            )}

            {/* SUBMIT PAYMENT */}
            <button
              type="button"
              onClick={handleSubmitPayment}
              disabled={submitting}
              className="btn btn-primary btn-lg w-100 fw-semibold"
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Submitting...
                </>
              ) : (
                <>
                  <i className="bi bi-upload me-2"></i>
                  Submit Payment
                </>
              )}
            </button>
          </div>
        </div>

        {/* BACK BUTTON */}
        <button
          type="button"
          onClick={() => navigate("/customer/book")}
          className="btn btn-outline-secondary w-100 mb-4"
        >
          <i className="bi bi-arrow-left me-2"></i>
          Back to Booking
        </button>
      </div>
    </div>
  );
}
