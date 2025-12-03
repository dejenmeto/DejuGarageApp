import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  Spinner,
  Alert,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { serviceService } from "../services/service.service";
import "./Services.css";

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await serviceService.getAll();
      setServices(response.services || []);
    } catch (error) {
      console.error("Error fetching services:", error);
      setError("Failed to load services");
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}m` : ""}`;
    }
    return `${minutes}m`;
  };

  const popularServices = services.slice(0, 6);
  const otherServices = services.slice(6);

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

  return (
    <div className="services-page">
      {/* Hero Section */}
      <section className="services-hero bg-primary text-white py-5">
        <Container>
          <Row className="text-center">
            <Col>
              <h1 className="display-4 fw-bold mb-4">Our Services</h1>
              <p className="lead mb-4">
                Comprehensive automotive services with quality workmanship and
                competitive pricing
              </p>
              <Button as={Link} to="/contact" variant="warning" size="lg">
                Schedule Service
              </Button>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Popular Services */}
      <section className="popular-services py-5">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">Popular Services</h2>
              <p className="section-subtitle text-muted">
                Our most requested automotive services
              </p>
            </Col>
          </Row>

          {error && (
            <Alert variant="danger" className="mb-4">
              {error}
            </Alert>
          )}

          <Row>
            {popularServices.length > 0 ? (
              popularServices.map((service) => (
                <Col lg={4} md={6} className="mb-4" key={service.service_id}>
                  <Card className="service-card h-100">
                    <Card.Body className="d-flex flex-column">
                      <div className="service-header mb-3">
                        <h5 className="card-title">{service.service_name}</h5>
                        <Badge bg="primary" className="price-badge">
                          ${parseFloat(service.service_price || 0).toFixed(2)}
                        </Badge>
                      </div>

                      <p className="card-text text-muted flex-grow-1">
                        {service.service_description ||
                          "Professional service with quality workmanship."}
                      </p>

                      <div className="service-footer mt-auto">
                        <div className="d-flex justify-content-between align-items-center">
                          <Badge
                            bg="outline-secondary"
                            className="duration-badge"
                          >
                            <i className="fas fa-clock me-1"></i>
                            {formatDuration(service.estimated_duration || 60)}
                          </Badge>
                          <Button
                            as={Link}
                            to="/contact"
                            variant="outline-primary"
                            size="sm"
                          >
                            Book Now
                          </Button>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))
            ) : (
              <Col className="text-center py-5">
                <i className="fas fa-tools fa-3x text-muted mb-3"></i>
                <h5>No services available</h5>
                <p className="text-muted">
                  Please check back later for our service offerings.
                </p>
              </Col>
            )}
          </Row>
        </Container>
      </section>

      {/* All Services Table */}
      {otherServices.length > 0 && (
        <section className="all-services bg-light py-5">
          <Container>
            <Row className="text-center mb-5">
              <Col>
                <h2 className="section-title">Complete Service List</h2>
                <p className="section-subtitle text-muted">
                  Full range of automotive services we offer
                </p>
              </Col>
            </Row>

            <Row className="justify-content-center">
              <Col lg={8}>
                <Card>
                  <Card.Body>
                    <div className="table-responsive">
                      <table className="table table-hover">
                        <thead>
                          <tr>
                            <th>Service</th>
                            <th>Description</th>
                            <th>Price</th>
                            <th>Duration</th>
                          </tr>
                        </thead>
                        <tbody>
                          {otherServices.map((service) => (
                            <tr key={service.service_id}>
                              <td>
                                <strong>{service.service_name}</strong>
                              </td>
                              <td className="text-muted">
                                {service.service_description ||
                                  "Professional automotive service"}
                              </td>
                              <td>
                                <strong className="text-primary">
                                  $
                                  {parseFloat(
                                    service.service_price || 0
                                  ).toFixed(2)}
                                </strong>
                              </td>
                              <td>
                                <span className="text-muted">
                                  {formatDuration(
                                    service.estimated_duration || 60
                                  )}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Container>
        </section>
      )}

      {/* CTA Section */}
      <section className="services-cta py-5 bg-dark text-white">
        <Container>
          <Row className="text-center">
            <Col>
              <h3 className="mb-3">Ready to Service Your Vehicle?</h3>
              <p className="mb-4">
                Contact us today to schedule an appointment or get a free
                estimate
              </p>
              <div className="cta-buttons">
                <Button
                  as={Link}
                  to="/contact"
                  variant="warning"
                  size="lg"
                  className="me-3"
                >
                  Get Free Estimate
                </Button>
                <Button
                  as={Link}
                  to="/contact"
                  variant="outline-light"
                  size="lg"
                >
                  Call Now
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Why Choose Us */}
      <section className="why-choose-us py-5">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">Why Choose Our Services?</h2>
            </Col>
          </Row>
          <Row>
            <Col md={4} className="text-center mb-4">
              <div className="feature-icon mb-3">
                <i className="fas fa-certificate fa-3x text-primary"></i>
              </div>
              <h5>Certified Technicians</h5>
              <p className="text-muted">
                Our team consists of certified professionals with extensive
                training and experience.
              </p>
            </Col>
            <Col md={4} className="text-center mb-4">
              <div className="feature-icon mb-3">
                <i className="fas fa-shield-alt fa-3x text-primary"></i>
              </div>
              <h5>Quality Guarantee</h5>
              <p className="text-muted">
                All our services come with a satisfaction guarantee and warranty
                on parts and labor.
              </p>
            </Col>
            <Col md={4} className="text-center mb-4">
              <div className="feature-icon mb-3">
                <i className="fas fa-clock fa-3x text-primary"></i>
              </div>
              <h5>Quick Turnaround</h5>
              <p className="text-muted">
                We value your time and strive to complete most services within
                the same day.
              </p>
            </Col>
          </Row>
        </Container>
      </section>
    </div>
  );
};

export default Services;
