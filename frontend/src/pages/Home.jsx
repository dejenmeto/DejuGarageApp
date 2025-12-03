import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Carousel,
  Spinner,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { serviceService } from "../services/service.service";
import Image from "../assets/images/changed.png";
// import Image from "../assets/images/dejen.jpg";

import "./Home.css";

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    customers: 1250,
    vehicles: 890,
    orders: 2547,
    experience: 15,
  });

  useEffect(() => {
    fetchServices();

    // Animate stats counter
    const timer = setTimeout(() => {
      setStats({
        customers: 1250,
        vehicles: 890,
        orders: 2547,
        experience: 15,
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const fetchServices = async () => {
    try {
      const response = await serviceService.getAll();
      setServices(response.services || []);
    } catch (error) {
      console.error("Error fetching services:", error);
    } finally {
      setLoading(false);
    }
  };

  const popularServices = services.slice(0, 4);

  const testimonials = [
    {
      id: 1,
      name: "John Smith",
      vehicle: "2020 Toyota Camry",
      text: "Excellent service! My car has never run better. The team at Dejen Garage is professional and trustworthy.",
      rating: 5,
    },
    {
      id: 2,
      name: "Sarah Johnson",
      vehicle: "2018 Honda CR-V",
      text: "Quick and reliable service. They fixed my AC issue in no time and the price was very reasonable.",
      rating: 5,
    },
    {
      id: 3,
      name: "Mike Davis",
      vehicle: "2019 Ford F-150",
      text: "Best garage in town! They're honest about what needs to be fixed and what can wait. Highly recommended!",
      rating: 5,
    },
  ];

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <i
        key={i}
        className={`fas fa-star ${i < rating ? "text-warning" : "text-muted"}`}
      ></i>
    ));
  };

  return (
    <div className="dejen">
      <div className="home-page">
        {/* Hero Section */}
        <section className="hero-section dejen">
          <Container>
            <Row className="align-items-center">
              <Col lg={6}>
                <h1 className="fade-in">
                  Professional Auto Repair & Maintenance
                </h1>
                <p className="lead fade-in">
                  Trust your vehicle to our certified technicians. We provide
                  comprehensive automotive services with quality workmanship and
                  excellent customer service.
                </p>
                <div className="hero-buttons">
                  <Button
                    as={Link}
                    to="/services"
                    variant="warning"
                    size="lg"
                    className="me-3 slide-in-left"
                  >
                    <i className="fas fa-tools me-2"></i>
                    Our Services
                  </Button>
                  <Button
                    as={Link}
                    to="/contact"
                    variant="outline-light"
                    size="lg"
                    className="slide-in-right"
                  >
                    <i className="fas fa-phone me-2"></i>
                    Contact Us
                  </Button>
                </div>
              </Col>
              <Col lg={6}>
                <div className="hero-image-placeholder">
                  <div className="image-frame">
                    <div className="image-placeholder d-flex align-items-center justify-content-center h-100">
                      <div className="text-center">
                        <i className="fas fa-car-repair fa-5x mb-3"></i>
                        {/* <h5>Garage Hero Image</h5> */}
                        {/* <p>Recommended: 800x600px</p>
                      <small>
                        Show your modern workshop or happy customers
                      </small> */}
                        <img src={Image} alt="My Example" width="300" />
                      </div>
                    </div>
                  </div>
                </div>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Stats Section */}
        <section className="stats-section">
          <Container>
            <Row className="text-center">
              <Col lg={3} md={6} className="stat-item">
                <span className="stat-number">{stats.customers}+</span>
                <div className="stat-label">Happy Customers</div>
              </Col>
              <Col lg={3} md={6} className="stat-item">
                <span className="stat-number">{stats.vehicles}+</span>
                <div className="stat-label">Vehicles Serviced</div>
              </Col>
              <Col lg={3} md={6} className="stat-item">
                <span className="stat-number">{stats.orders}+</span>
                <div className="stat-label">Completed Orders</div>
              </Col>
              <Col lg={3} md={6} className="stat-item">
                <span className="stat-number">{stats.experience}</span>
                <div className="stat-label">Years Experience</div>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Features Section */}
        <section className="features-section">
          <Container>
            <Row className="text-center mb-5">
              <Col>
                <h2 className="section-title">Why Choose Dejen Garage?</h2>
                <p className="section-subtitle">
                  Experience the difference with our professional auto care
                  services
                </p>
              </Col>
            </Row>
            <Row>
              <Col md={4} className="mb-4">
                <Card className="feature-card h-100 text-center">
                  <Card.Body>
                    <div className="feature-icon mb-3">
                      <i className="fas fa-certificate fa-3x"></i>
                    </div>
                    <Card.Title>Certified Technicians</Card.Title>
                    <Card.Text>
                      Our team consists of certified professionals with years of
                      experience in automotive repair and maintenance.
                    </Card.Text>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4} className="mb-4">
                <Card className="feature-card h-100 text-center">
                  <Card.Body>
                    <div className="feature-icon mb-3">
                      <i className="fas fa-tools fa-3x"></i>
                    </div>
                    <Card.Title>Modern Equipment</Card.Title>
                    <Card.Text>
                      We use state-of-the-art diagnostic tools and equipment to
                      ensure accurate and efficient repairs.
                    </Card.Text>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4} className="mb-4">
                <Card className="feature-card h-100 text-center">
                  <Card.Body>
                    <div className="feature-icon mb-3">
                      <i className="fas fa-clock fa-3x"></i>
                    </div>
                    <Card.Title>Quick Service</Card.Title>
                    <Card.Text>
                      We value your time and strive to complete most repairs
                      within the same day with our efficient workflow.
                    </Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Services Preview */}
        <section className="services-preview">
          <Container>
            <Row className="text-center mb-5">
              <Col>
                <h2 className="section-title">Our Popular Services</h2>
                <p className="section-subtitle">
                  Professional automotive services at competitive prices
                </p>
              </Col>
            </Row>
            <Row>
              {loading ? (
                // Loading skeleton
                Array.from({ length: 4 }).map((_, index) => (
                  <Col md={3} className="mb-4" key={index}>
                    <Card className="service-card h-100 text-center loading-placeholder">
                      <Card.Body style={{ height: "150px" }}></Card.Body>
                    </Card>
                  </Col>
                ))
              ) : popularServices.length > 0 ? (
                popularServices.map((service) => (
                  <Col md={3} className="mb-4" key={service.service_id}>
                    <Card className="service-card h-100 text-center">
                      <Card.Body>
                        <Card.Title>{service.service_name}</Card.Title>
                        <Card.Text>
                          {service.service_description ||
                            "Professional service with quality workmanship."}
                        </Card.Text>
                        <div className="price-tag">
                          <strong className="text-primary">
                            ${parseFloat(service.service_price || 0).toFixed(2)}
                          </strong>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))
              ) : (
                <Col className="text-center">
                  <p className="text-muted">Services coming soon...</p>
                </Col>
              )}
            </Row>
            <Row className="text-center mt-4">
              <Col>
                <Button as={Link} to="/services" variant="primary" size="lg">
                  View All Services
                </Button>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Testimonials */}
        <section className="testimonials-section">
          <Container>
            <Row className="text-center mb-5">
              <Col>
                <h2 className="text-white">What Our Customers Say</h2>
                <p className="text-white-50">Don't just take our word for it</p>
              </Col>
            </Row>
            <Row>
              {testimonials.map((testimonial) => (
                <Col md={4} className="mb-4" key={testimonial.id}>
                  <Card className="testimonial-card h-100">
                    <Card.Body>
                      <div className="text-warning mb-3">
                        {renderStars(testimonial.rating)}
                      </div>
                      <p className="testimonial-text">"{testimonial.text}"</p>
                      <div>
                        <div className="testimonial-author">
                          {testimonial.name}
                        </div>
                        <div className="testimonial-vehicle">
                          {testimonial.vehicle}
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </Container>
        </section>

        {/* CTA Section */}
        <section className="cta-section">
          <Container>
            <Row className="text-center">
              <Col>
                <h3>Ready to Service Your Vehicle?</h3>
                <p>
                  Schedule an appointment today and experience quality auto care
                </p>
                {isAuthenticated ? (
                  <Button
                    as={Link}
                    to="/admin/order"
                    variant="warning"
                    size="lg"
                  >
                    Create New Order
                  </Button>
                ) : (
                  <Button as={Link} to="/contact" variant="warning" size="lg">
                    Contact Us Now
                  </Button>
                )}
              </Col>
            </Row>
          </Container>
        </section>
      </div>
    </div>
  );
};

export default Home;
