import { Routes, Route } from "react-router-dom";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import MyProfile from "./pages/MyProfile";
import CustomerHome from "./pages/CustomerHome";
import BookCourt from "./pages/BookCourt";
import PaymentInstructions from "./pages/PaymentInstruction";
import MyReservations from "./pages/MyReservation";
import CustomerAlerts from "./pages/CustomerAlert";
import CustomerProfile from "./pages/CustomerProfile";
import AdminDashboard from "./pages/AdminDashboard";
import StaffAdminLogin from "./pages/StaffAdminLogin";
import AdminReservations from "./pages/AdminReservation";
import AdminCalendar from "./pages/AdminCalendar";
import AdminCustomers from "./pages/AdminCustomers";
import AdminCourts from "./pages/AdminCourts";
import AdminPayments from "./pages/AdminPayments";
import AdminReports from "./pages/AdminReports";
import AdminCancellations from "./pages/AdminCancellations";
import AdminBookingReports from "./pages/AdminBookingReports";
import AdminNotifications from "./pages/AdminNotifications";
import AdminSettings from "./pages/AdminSettings";
import AdminStaff from "./pages/AdminStaff";

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<MyProfile />} />
        <Route path="/customer/dashboard" element={<CustomerHome />} />
        <Route path="/customer/book" element={<BookCourt />} />
        <Route
          path="/customer/payment-instructions"
          element={<PaymentInstructions />}
        />
        <Route path="/customer/reservations" element={<MyReservations />} />
        <Route path="/customer/alerts" element={<CustomerAlerts />} />

        <Route path="/customer/profile" element={<CustomerProfile />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/login" element={<StaffAdminLogin />} />
        <Route path="/admin/reservations" element={<AdminReservations />} />
        <Route path="/admin/calendar" element={<AdminCalendar />} />
        <Route path="/admin/customers" element={<AdminCustomers />} />
        <Route path="/admin/courts" element={<AdminCourts />} />
        <Route path="/admin/payments" element={<AdminPayments />} />
        <Route path="/admin/income-reports" element={<AdminReports />} />
        <Route path="/admin/cancellations" element={<AdminCancellations />} />
        <Route path="/admin/notifications" element={<AdminNotifications />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
        <Route path="/admin/staff" element={<AdminStaff />} />
        <Route
          path="/admin/booking-reports"
          element={<AdminBookingReports />}
        />
      </Routes>
    </>
  );
}

export default App;
