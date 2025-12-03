// import React from "react";
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import PrivateRoute from "./components/auth/PrivateRoute";
import Header from "./components/Header/Header";
import Footer from "./components/footer/Footer";

// Public Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Contact from "./pages/Contact";
import Login from "./pages/Login";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import EmployeesList from "./pages/admin/EmployeesList";
import AddEmployee from "./pages/admin/AddEmployee";
import EditEmployee from "./pages/admin/EditEmployee";
import CustomersList from "./pages/admin/CustomersList";
import AddCustomer from "./pages/admin/AddCustomer";
import EditCustomer from "./pages/admin/EditCustomer";
import CustomerDetails from "./pages/admin/CustomerDetails";
import OrdersList from "./pages/admin/OrdersList";
import AddOrder from "./pages/admin/AddOrder";
import EditOrder from "./pages/admin/EditOrder";
import ServicesList from "./pages/admin/ServicesList";
import AddService from "./pages/admin/AddService";
import EditService from "./pages/admin/EditService";
import "./App.css";

function App() {
  return (
    <AuthProvider>
      <div className="App d-flex flex-column min-vh-100">
        <Header />
        <main className="flex-grow-1">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <PrivateRoute>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/employees"
              element={
                <PrivateRoute>
                  <EmployeesList />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/add-employee"
              element={
                <PrivateRoute>
                  <AddEmployee />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/employee/edit/:id"
              element={
                <PrivateRoute>
                  <EditEmployee />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/customers"
              element={
                <PrivateRoute>
                  <CustomersList />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/add-customer"
              element={
                <PrivateRoute>
                  <AddCustomer />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/customer/edit/:id"
              element={
                <PrivateRoute>
                  <EditCustomer />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/customer/:customerId"
              element={
                <PrivateRoute>
                  <CustomerDetails />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <PrivateRoute>
                  <OrdersList />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/order"
              element={
                <PrivateRoute>
                  <AddOrder />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/order/:orderHash/edit"
              element={
                <PrivateRoute>
                  <EditOrder />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/services"
              element={
                <PrivateRoute>
                  <ServicesList />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/add-service"
              element={
                <PrivateRoute>
                  <AddService />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/service/edit/:id"
              element={
                <PrivateRoute>
                  <EditService />
                </PrivateRoute>
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
}

export default App;
