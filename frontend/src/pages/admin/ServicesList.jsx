import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Badge,
  Form,
  InputGroup,
  Spinner,
  Alert,
  Modal,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { serviceService } from "../../services/service.service";
import "./style.css";

const ServicesList = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await serviceService.getAll();
      setServices(response.services || []);
    } catch (error) {
      console.error("Error fetching services:", error);
      setError("Failed to fetch services");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.trim() === "") {
      fetchServices();
      return;
    }

    try {
      setLoading(true);
      const response = await serviceService.search(query);
      setServices(response.services || []);
    } catch (error) {
      console.error("Error searching services:", error);
      setError("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (service) => {
    setServiceToDelete(service);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await serviceService.delete(serviceToDelete.service_id);
      setServices(
        services.filter((s) => s.service_id !== serviceToDelete.service_id)
      );
      setShowDeleteModal(false);
      setServiceToDelete(null);
    } catch (error) {
      console.error("Error deleting service:", error);
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError("Failed to delete service");
      }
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

  const filteredServices = services.filter(
    (service) =>
      service.service_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.service_description
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

  if (loading && services.length === 0) {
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
    <Container className="services-list py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2 mb-1">Services</h1>
              <p className="text-muted mb-0">
                Manage your service offerings and pricing
              </p>
            </div>
            <Button as={Link} to="/admin/add-service" variant="primary">
              <i className="fas fa-plus me-2"></i>
              Add Service
            </Button>
          </div>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {/* Search */}
      <Row className="mb-3">
        <Col md={6}>
          <InputGroup>
            <InputGroup.Text>
              <i className="fas fa-search"></i>
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search services by name or description..."
              value={searchQuery}
              onChange={handleSearch}
            />
          </InputGroup>
        </Col>
        <Col md={6} className="text-end">
          <small className="text-muted">
            Showing {filteredServices.length} of {services.length} services
          </small>
        </Col>
      </Row>

      {/* Services Table */}
      <Card>
        <Card.Body>
          {filteredServices.length > 0 ? (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Service Name</th>
                  <th>Description</th>
                  <th>Price</th>
                  <th>Duration</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredServices.map((service) => (
                  <tr key={service.service_id}>
                    <td>
                      <div>
                        <strong>{service.service_name}</strong>
                      </div>
                    </td>
                    <td>
                      <div className="text-muted">
                        {service.service_description ||
                          "No description provided"}
                      </div>
                    </td>
                    <td>
                      <Badge bg="success" className="fs-6">
                        ${parseFloat(service.service_price || 0).toFixed(2)}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg="info" className="fs-6">
                        {formatDuration(service.estimated_duration || 60)}
                      </Badge>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        {/* <Button
                          as={Link}
                          to={`/admin/service/edit/${service.service_id}`}
                          variant="outline-primary"
                          size="sm"
                          title="Edit Service"
                        >
                          <i className="fas fa-edit"></i>
                        </Button> */}
                        <Button
                          as={Link}
                          to={`/admin/service/edit/${service.service_id}`}
                          variant="outline-primary"
                          size="sm"
                          title="Edit Service"
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteClick(service)}
                          title="Delete Service"
                        >
                          <i className="fas fa-trash"></i>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="text-center py-5">
              <i className="fas fa-tools fa-3x text-muted mb-3"></i>
              <h5>No services found</h5>
              <p className="text-muted mb-3">
                {searchQuery
                  ? "Try adjusting your search terms"
                  : "Get started by adding your first service"}
              </p>
              <Button as={Link} to="/admin/add-service" variant="primary">
                Add Service
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete the service "
          {serviceToDelete?.service_name}"?
          {serviceToDelete?.is_used_in_orders && (
            <Alert variant="warning" className="mt-2">
              <i className="fas fa-exclamation-triangle me-2"></i>
              This service is being used in existing orders and cannot be
              deleted.
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleDeleteConfirm}
            disabled={serviceToDelete?.is_used_in_orders}
          >
            Delete Service
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ServicesList;
