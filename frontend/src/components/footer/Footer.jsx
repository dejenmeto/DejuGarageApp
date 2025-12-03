import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import "./Footer.css";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer bg-dark text-white">
      <Container className="py-5">
        <Row>
          <Col lg={4} className="mb-4">
            <h5 className="footer-brand mb-3">
              <i className="fas fa-car me-2"></i>
              Dejen Garage
            </h5>
            <p className="footer-link">
              Your trusted partner for professional automotive repair and
              maintenance services. We're committed to keeping your vehicle
              running smoothly and safely.
            </p>
            <div className="social-links">
              <a href="#" className="social-link">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#" className="social-link">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" className="social-link">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#" className="social-link">
                <i className="fab fa-linkedin-in"></i>
              </a>
            </div>
          </Col>

          <Col lg={2} md={6} className="mb-4">
            <h6 className="footer-title mb-3">Quick Links</h6>
            <ul className="footer-links list-unstyled">
              <li>
                <Link to="/" className="footer-link">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="footer-link">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/services" className="footer-link">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/contact" className="footer-link">
                  Contact
                </Link>
              </li>
            </ul>
          </Col>

          <Col lg={3} md={6} className="mb-4">
            <h6 className="footer-title mb-3">Our Services</h6>
            <ul className="footer-links list-unstyled">
              <li>
                <a href="#" className="footer-link">
                  Oil Changes
                </a>
              </li>
              <li>
                <a href="#" className="footer-link">
                  Brake Service
                </a>
              </li>
              <li>
                <a href="#" className="footer-link">
                  Engine Repair
                </a>
              </li>
              <li>
                <a href="#" className="footer-link">
                  AC Service
                </a>
              </li>
              <li>
                <a href="#" className="footer-link">
                  Tire Services
                </a>
              </li>
            </ul>
          </Col>

          <Col lg={3} className="mb-4">
            <h6 className="footer-title mb-3">Contact Info</h6>
            <div className="contact-info">
              <div className="contact-item mb-2">
                <i className="fas fa-map-marker-alt me-2"></i>
                <span>123 Garage Street, Automotive City</span>
              </div>
              <div className="contact-item mb-2">
                <i className="fas fa-phone me-2"></i>
                <span>(251) 990749862</span>
              </div>
              <div className="contact-item mb-2">
                <i className="fas fa-envelope me-2"></i>
                <span>dejen613@gmail.com</span>
              </div>
              <div className="contact-item">
                <i className="fas fa-clock me-2"></i>
                <span>Mon-Fri: 7AM-6PM</span>
              </div>
            </div>
          </Col>
        </Row>
      </Container>

      <div className="footer-bottom py-3 border-top border-secondary">
        <Container>
          <Row className="align-items-center">
            <Col md={6}>
              <p className="mb-0  ">
                &copy; {currentYear} Dejen Garage. All rights reserved.
              </p>
            </Col>
            <Col md={6} className="text-md-end">
              <div className="footer-bottom-links">
                <a href="#" className="dejen me-3">
                  Privacy Policy
                </a>
                <a href="#" className="dejen">
                  Terms of Service
                </a>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    </footer>
  );
};

export default Footer;
