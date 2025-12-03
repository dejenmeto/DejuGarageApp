import React, { useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  Spinner,
} from "react-bootstrap";
import "./Contact.css";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    vehicle: "",
    service: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Simulate form submission
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      setSubmitted(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        vehicle: "",
        service: "",
        message: "",
      });
    } catch (error) {
      setError("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const serviceOptions = [
    "Oil Change",
    "Brake Service",
    "Tire Rotation",
    "Engine Diagnostic",
    "AC Service",
    "Battery Replacement",
    "Transmission Service",
    "Other",
  ];

  return (
    <div className="contact-page">
      {/* Hero Section */}
      <section className="contact-hero bg-primary text-white py-5">
        <Container>
          <Row className="text-center">
            <Col>
              <h1 className="display-4 fw-bold mb-4">Contact Us</h1>
              <p className="lead mb-4">
                Get in touch with our team for any inquiries or to schedule your
                service
              </p>
            </Col>
          </Row>
        </Container>
      </section>

      <Container className="py-5">
        <Row>
          {/* Contact Information */}
          <Col lg={4} className="mb-4">
            <Card className="contact-info-card h-100">
              <Card.Body>
                <h4 className="mb-4">Get In Touch</h4>

                <div className="contact-item mb-4">
                  <div className="contact-icon">
                    <i className="fas fa-map-marker-alt"></i>
                  </div>
                  <div className="contact-details">
                    <h6>Our Location</h6>
                    <p className="text-muted mb-0">
                      123 Garage Street
                      <br />
                      Automotive City, AC 12345
                    </p>
                  </div>
                </div>

                <div className="contact-item mb-4">
                  <div className="contact-icon">
                    <i className="fas fa-phone"></i>
                  </div>
                  <div className="contact-details">
                    <h6>Phone Number</h6>
                    <p className="text-muted mb-0">
                      <a
                        href="tel:+1234567890"
                        className="text-decoration-none"
                      >
                        (555) 123-4567
                      </a>
                    </p>
                  </div>
                </div>

                <div className="contact-item mb-4">
                  <div className="contact-icon">
                    <i className="fas fa-envelope"></i>
                  </div>
                  <div className="contact-details">
                    <h6>Email Address</h6>
                    <p className="text-muted mb-0">
                      <a
                        href="mailto:info@dejengarage.com"
                        className="text-decoration-none"
                      >
                        info@dejengarage.com
                      </a>
                    </p>
                  </div>
                </div>

                <div className="contact-item mb-4">
                  <div className="contact-icon">
                    <i className="fas fa-clock"></i>
                  </div>
                  <div className="contact-details">
                    <h6>Business Hours</h6>
                    <p className="text-muted mb-0">
                      Mon - Fri: 7:00 AM - 6:00 PM
                      <br />
                      Saturday: 8:00 AM - 4:00 PM
                      <br />
                      Sunday: Closed
                    </p>
                  </div>
                </div>

                <div className="social-links mt-4">
                  <h6 className="mb-3">Follow Us</h6>
                  <div className="d-flex gap-3">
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
                </div>
              </Card.Body>
            </Card>
          </Col>

          {/* Contact Form */}
          <Col lg={8}>
            <Card>
              <Card.Body>
                <h4 className="mb-4">Schedule a Service</h4>

                {submitted && (
                  <Alert variant="success" className="mb-4">
                    <i className="fas fa-check-circle me-2"></i>
                    Thank you for your message! We'll get back to you within 24
                    hours.
                  </Alert>
                )}

                {error && (
                  <Alert variant="danger" className="mb-4">
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Full Name *</Form.Label>
                        <Form.Control
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          placeholder="Enter your full name"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email Address *</Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          placeholder="Enter your email"
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Phone Number *</Form.Label>
                        <Form.Control
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          placeholder="Enter your phone number"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Vehicle Information</Form.Label>
                        <Form.Control
                          type="text"
                          name="vehicle"
                          value={formData.vehicle}
                          onChange={handleChange}
                          placeholder="Year, Make, Model (e.g., 2020 Toyota Camry)"
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>Service Interested In</Form.Label>
                    <Form.Select
                      name="service"
                      value={formData.service}
                      onChange={handleChange}
                    >
                      <option value="">Select a service...</option>
                      {serviceOptions.map((service) => (
                        <option key={service} value={service}>
                          {service}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label>Message *</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={5}
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      placeholder="Tell us about your vehicle concerns or specific service needs..."
                    />
                  </Form.Group>

                  <div className="d-grid">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Spinner
                            as="span"
                            animation="border"
                            size="sm"
                            role="status"
                            aria-hidden="true"
                            className="me-2"
                          />
                          Sending Message...
                        </>
                      ) : (
                        "Send Message"
                      )}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>

            {/* Map Section */}
            <Card className="mt-4">
              <Card.Body>
                <h5 className="mb-3">Find Us</h5>
                <div className="map-placeholder bg-light rounded text-center py-5">
                  <i className="fas fa-map fa-3x text-muted mb-3"></i>
                  <p className="text-muted mb-0">Interactive Map Coming Soon</p>
                  <small className="text-muted">
                    We're located in the heart of Automotive City
                  </small>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Emergency Services */}
      <section className="emergency-services bg-warning py-4">
        <Container>
          <Row className="align-items-center">
            <Col md={8}>
              <h5 className="mb-1">Emergency Roadside Assistance Available</h5>
              <p className="mb-0">24/7 towing and emergency services</p>
            </Col>
            <Col md={4} className="text-md-end">
              <Button variant="dark" size="lg">
                <i className="fas fa-phone me-2"></i>
                Call Now: (555) 123-EMRG
              </Button>
            </Col>
          </Row>
        </Container>
      </section>
    </div>
  );
};

export default Contact;
