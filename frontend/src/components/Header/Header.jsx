import React from "react";
import { Navbar, Nav, Container, NavDropdown } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
// import "./Header.css";

const Header = () => {
  const { employee, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="navbar-custom">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">
          🚗 Dejen Garage
          {/* Dejen Garage */}
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">
              Home
            </Nav.Link>
            <Nav.Link as={Link} to="/about">
              About Us
            </Nav.Link>
            <Nav.Link as={Link} to="/services">
              Services
            </Nav.Link>
            <Nav.Link as={Link} to="/contact">
              Contact
            </Nav.Link>

            {isAuthenticated && (
              <NavDropdown title="Admin" id="admin-nav-dropdown">
                <NavDropdown.Item as={Link} to="/admin">
                  Dashboard
                </NavDropdown.Item>
                {/* simply underline */}
                <NavDropdown.Divider />
                <NavDropdown.Item as={Link} to="/admin/employees">
                  Employees
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/admin/customers">
                  Customers
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/admin/orders">
                  Orders
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/admin/services">
                  Services
                </NavDropdown.Item>
              </NavDropdown>
            )}
          </Nav>

          <Nav>
            {isAuthenticated ? (
              <NavDropdown
                title={`${employee?.employee_first_name} ${employee?.employee_last_name}`}
                id="user-nav-dropdown"
                align="end"
              >
                <NavDropdown.Item as={Link} to="/admin">
                  Dashboard
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>
                  Logout
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <Nav.Link as={Link} to="/login">
                Login
              </Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
