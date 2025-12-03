import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { Spinner, Container } from "react-bootstrap";

const PrivateRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, employee, loading } = useAuth();

  if (loading) {
    return (
      <Container
        className="d-flex justify-content-center align-items-center"
        style={{ height: "50vh" }}
      >
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && employee?.company_role_name !== requiredRole) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

export default PrivateRoute;
