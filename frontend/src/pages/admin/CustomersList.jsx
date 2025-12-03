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
import { customerService } from "../../services/customer.service";
import "./style.css";

const CustomersList = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await customerService.getAll();
      setCustomers(response.customers || []);
    } catch (error) {
      console.error("Error fetching customers:", error);
      setError("Failed to fetch customers");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.trim() === "") {
      fetchCustomers();
      return;
    }

    try {
      setLoading(true);
      const response = await customerService.search(query);
      setCustomers(response.customers || []);
    } catch (error) {
      console.error("Error searching customers:", error);
      setError("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (customer) => {
    setCustomerToDelete(customer);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await customerService.delete(customerToDelete.customer_id);
      setCustomers(
        customers.filter(
          (cust) => cust.customer_id !== customerToDelete.customer_id
        )
      );
      setShowDeleteModal(false);
      setCustomerToDelete(null);
    } catch (error) {
      console.error("Error deleting customer:", error);
      setError("Failed to delete customer");
    }
  };

  const getStatusBadge = (active) => {
    return active ? (
      <Badge bg="success">Active</Badge>
    ) : (
      <Badge bg="secondary">Inactive</Badge>
    );
  };

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.customer_first_name
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      customer.customer_last_name
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      customer.customer_email
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      customer.customer_phone_number
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

  if (loading && customers.length === 0) {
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
    <Container className="customers-list py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2 mb-1">Customers</h1>
              <p className="text-muted mb-0">Manage your customer database</p>
            </div>
            <Button as={Link} to="/admin/add-customer" variant="primary">
              <i className="fas fa-plus me-2"></i>
              Add Customer
            </Button>
          </div>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {/* Search and Filters */}
      <Row className="mb-3">
        <Col md={6}>
          <InputGroup>
            <InputGroup.Text>
              <i className="fas fa-search"></i>
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search customers by name, email, or phone..."
              value={searchQuery}
              onChange={handleSearch}
            />
          </InputGroup>
        </Col>
        <Col md={6} className="text-end">
          <small className="text-muted">
            Showing {filteredCustomers.length} of {customers.length} customers
          </small>
        </Col>
      </Row>

      {/* Customers Table */}
      <Card>
        <Card.Body>
          {filteredCustomers.length > 0 ? (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Vehicles</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.customer_id}>
                    <td>
                      <div>
                        <strong>
                          {customer.customer_first_name}{" "}
                          {customer.customer_last_name}
                        </strong>
                      </div>
                    </td>
                    <td>{customer.customer_email}</td>
                    <td>{customer.customer_phone_number}</td>
                    <td>
                      <Badge bg="info">{customer.vehicle_count || 0}</Badge>
                    </td>
                    <td>{getStatusBadge(customer.active_customer_status)}</td>
                    <td>
                      {customer.customer_added_date
                        ? new Date(
                            customer.customer_added_date
                          ).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <Button
                          as={Link}
                          to={`/admin/customer/${customer.customer_id}`}
                          variant="outline-info"
                          size="sm"
                          title="View Details"
                        >
                          <i className="fas fa-eye"></i>
                        </Button>
                        <Button
                          as={Link}
                          to={`/admin/customer/edit/${customer.customer_id}`}
                          variant="outline-primary"
                          size="sm"
                          title="Edit"
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteClick(customer)}
                          title="Delete"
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
              <i className="fas fa-users fa-3x text-muted mb-3"></i>
              <h5>No customers found</h5>
              <p className="text-muted mb-3">
                {searchQuery
                  ? "Try adjusting your search terms"
                  : "Get started by adding your first customer"}
              </p>
              <Button as={Link} to="/admin/add-customer" variant="primary">
                Add Customer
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
          Are you sure you want to delete{" "}
          {customerToDelete?.customer_first_name}{" "}
          {customerToDelete?.customer_last_name}? This will also remove all
          their vehicles and order history.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteConfirm}>
            Delete Customer
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default CustomersList;
