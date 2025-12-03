import React from "react";
import { Container, Row, Col, Card } from "react-bootstrap";
import "./About.css";
import photo from "../assets/images/dejen.jpg";

const About = () => {
  return (
    <div className="about-page">
      <Container className="py-5">
        {/* Header Section */}
        <Row className="mb-5">
          <Col>
            <h1 className="display-4 text-center mb-4">About Dejen Garage</h1>
            <p className="lead text-center text-muted">
              Your trusted partner in automotive care since 2010
            </p>
          </Col>
        </Row>

        {/* Main Content */}
        <Row className="align-items-center mb-5">
          <Col lg={6}>
            <div className="about-image-placeholder mb-4">
              {/* Replace with actual garage team/building photo */}
              <div className="image-frame bg-light rounded">
                <div className="image-placeholder d-flex align-items-center justify-content-center h-100">
                  <div className="text-center text-muted">
                    <i className="fas fa-building fa-5x mb-3"></i>
                    {/* <p>Garage Building/Team Photo</p> */}
                    {/* <small>Recommended: 600x400px</small> */}
                    <img src={photo} />
                  </div>
                </div>
              </div>
            </div>
          </Col>
          <Col lg={6}>
            <h2 className="mb-4">Our Story</h2>
            <p className="mb-3">
              Founded in 2010, Dejen Garage has been serving the community with
              reliable and professional automotive services. What started as a
              small repair shop has grown into a full-service automotive center
              trusted by thousands of customers.
            </p>
            <p className="mb-3">
              Our commitment to quality workmanship, honest pricing, and
              exceptional customer service has been the cornerstone of our
              success. We believe in building long-term relationships with our
              customers based on trust and reliability.
            </p>
            <p>
              Today, we continue to evolve with the latest automotive
              technologies while maintaining our core values of integrity and
              excellence in every service we provide.
            </p>
          </Col>
        </Row>

        {/* Mission & Vision */}
        <Row className="mb-5">
          <Col md={6} className="mb-4">
            <Card className="h-100 mission-card">
              <Card.Body className="text-center">
                <div className="icon-wrapper mb-3">
                  <i className="fas fa-bullseye fa-2x text-primary"></i>
                </div>
                <Card.Title>Our Mission</Card.Title>
                <Card.Text>
                  To provide exceptional automotive services that exceed
                  customer expectations through technical expertise, quality
                  workmanship, and honest communication. We strive to be the
                  most trusted auto repair facility in our community.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6} className="mb-4">
            <Card className="h-100 vision-card">
              <Card.Body className="text-center">
                <div className="icon-wrapper mb-3">
                  <i className="fas fa-eye fa-2x text-primary"></i>
                </div>
                <Card.Title>Our Vision</Card.Title>
                <Card.Text>
                  To be the leading automotive service center known for
                  innovation, customer satisfaction, and community involvement.
                  We aim to set the standard for excellence in the automotive
                  repair industry while growing sustainably and responsibly.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Team Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="text-center mb-5">Meet Our Team</h2>
            <Row>
              <Col lg={4} className="mb-4">
                <Card className="team-card text-center">
                  <Card.Body>
                    <div className="team-photo-placeholder mb-3 mx-auto">
                      {/* Replace with team member photo */}
                      <div className="image-frame rounded-circle bg-light">
                        <div className="image-placeholder d-flex align-items-center justify-content-center h-100">
                          <img src={photo} />
                          <i className="fas fa-user fa-3x text-muted"></i>
                        </div>
                      </div>
                    </div>
                    <Card.Title>John Smith</Card.Title>
                    <Card.Subtitle className="mb-2 text-muted">
                      Head Technician
                    </Card.Subtitle>
                    <Card.Text>
                      Certified master technician with 15+ years of experience
                      in automotive repair and diagnostics.
                    </Card.Text>
                  </Card.Body>
                </Card>
              </Col>
              <Col lg={4} className="mb-4">
                <Card className="team-card text-center">
                  <Card.Body>
                    <div className="team-photo-placeholder mb-3 mx-auto">
                      {/* Replace with team member photo */}
                      <div className="image-frame rounded-circle bg-light">
                        <div className="image-placeholder d-flex align-items-center justify-content-center h-100">
                          <img src={photo} />
                          <i className="fas fa-user fa-3x text-muted"></i>
                        </div>
                      </div>
                    </div>
                    <Card.Title>Sarah Johnson</Card.Title>
                    <Card.Subtitle className="mb-2 text-muted">
                      Service Manager
                    </Card.Subtitle>
                    <Card.Text>
                      Dedicated to ensuring excellent customer service and
                      smooth operation of all garage activities.
                    </Card.Text>
                  </Card.Body>
                </Card>
              </Col>
              <Col lg={4} className="mb-4">
                <Card className="team-card text-center">
                  <Card.Body>
                    <div className="team-photo-placeholder mb-3 mx-auto">
                      {/* Replace with team member photo */}
                      <div className="image-frame rounded-circle bg-light">
                        <div className="image-placeholder d-flex align-items-center justify-content-center h-100">
                          <img src={photo} />
                          <i className="fas fa-user fa-3x text-muted"></i>
                        </div>
                      </div>
                    </div>
                    <Card.Title>Mike Davis</Card.Title>
                    <Card.Subtitle className="mb-2 text-muted">
                      Automotive Technician
                    </Card.Subtitle>
                    <Card.Text>
                      Specialized in electrical systems and modern vehicle
                      diagnostics with 8 years of hands-on experience.
                    </Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Values Section */}
        <Row>
          <Col>
            <h2 className="text-center mb-5">Our Values</h2>
            <Row>
              <Col md={4} className="mb-4">
                <div className="value-item text-center">
                  <div className="value-icon mb-3">
                    <i className="fas fa-handshake fa-2x text-primary"></i>
                  </div>
                  <h5>Integrity</h5>
                  <p className="text-muted">
                    We believe in honest communication and transparent pricing.
                    No hidden fees, no unnecessary repairs.
                  </p>
                </div>
              </Col>
              <Col md={4} className="mb-4">
                <div className="value-item text-center">
                  <div className="value-icon mb-3">
                    <i className="fas fa-award fa-2x text-primary"></i>
                  </div>
                  <h5>Quality</h5>
                  <p className="text-muted">
                    We use only the best parts and follow manufacturer
                    specifications to ensure long-lasting repairs.
                  </p>
                </div>
              </Col>
              <Col md={4} className="mb-4">
                <div className="value-item text-center">
                  <div className="value-icon mb-3">
                    <i className="fas fa-users fa-2x text-primary"></i>
                  </div>
                  <h5>Community</h5>
                  <p className="text-muted">
                    We're proud to be part of this community and support local
                    initiatives and events.
                  </p>
                </div>
              </Col>
            </Row>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default About;
