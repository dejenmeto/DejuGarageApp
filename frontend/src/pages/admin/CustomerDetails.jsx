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
  Table,
  Modal,
  Form,
} from "react-bootstrap";
import { useParams, Link, useNavigate } from "react-router-dom";
import { customerService } from "../../services/customer.service";
import { orderService } from "../../services/order.service";
import "./style.css";

const CustomerDetails = () => {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [vehicleFormData, setVehicleFormData] = useState({
    year: new Date().getFullYear(),
    make: "",
    model: "",
    type: "Sedan",
    mileage: 0,
    tag: "",
    serial: "",
    color: "",
  });

  useEffect(() => {
    fetchCustomerDetails();
  }, [customerId]);

  const fetchCustomerDetails = async () => {
    try {
      setLoading(true);
      const [customerRes, vehiclesRes, ordersRes] = await Promise.all([
        customerService.getById(customerId),
        customerService.getVehicles(customerId),
        orderService.search(customerId), // Search orders by customer ID
      ]);

      setCustomer(customerRes.customer);
      setVehicles(vehiclesRes.vehicles || []);
      setOrders(ordersRes.orders || []);
    } catch (error) {
      console.error("Error fetching customer details:", error);
      setError("Failed to fetch customer details");
    } finally {
      setLoading(false);
    }
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    try {
      await customerService.addVehicle(customerId, vehicleFormData);
      setShowAddVehicleModal(false);
      setVehicleFormData({
        year: new Date().getFullYear(),
        make: "",
        model: "",
        type: "Sedan",
        mileage: 0,
        tag: "",
        serial: "",
        color: "",
      });
      fetchCustomerDetails(); // Refresh data
    } catch (error) {
      console.error("Error adding vehicle:", error);
      setError("Failed to add vehicle");
    }
  };

  const handleVehicleFormChange = (e) => {
    const { name, value } = e.target;
    setVehicleFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      1: { variant: "warning", text: "Pending" },
      2: { variant: "success", text: "Completed" },
      3: { variant: "info", text: "In Progress" },
      4: { variant: "danger", text: "Cancelled" },
    };

    const statusInfo = statusMap[status] || {
      variant: "secondary",
      text: "Unknown",
    };
    return <Badge bg={statusInfo.variant}>{statusInfo.text}</Badge>;
  };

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

  if (!customer) {
    return (
      <Container className="py-4">
        <Alert variant="danger">Customer not found</Alert>
        <Button onClick={() => navigate("/admin/customers")}>
          Back to Customers
        </Button>
      </Container>
    );
  }

  return (
    <Container className="customer-details py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2 mb-1">
                {customer.customer_first_name} {customer.customer_last_name}
              </h1>
              <p className="text-muted mb-0">Customer details and history</p>
            </div>
            <div className="d-flex gap-2">
              <Button
                variant="outline-primary"
                onClick={() => setShowAddVehicleModal(true)}
              >
                <i className="fas fa-car me-2"></i>
                Add Vehicle
              </Button>
              <Button
                as={Link}
                to={`/admin/customer/edit/${customerId}`}
                variant="primary"
              >
                <i className="fas fa-edit me-2"></i>
                Edit Customer
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      <Row>
        {/* Customer Information */}
        <Col lg={4} className="mb-4">
          <Card>
            <Card.Header>
              <h5 className="mb-0">Customer Information</h5>
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <strong>Email:</strong>
                <div>{customer.customer_email}</div>
              </div>
              <div className="mb-3">
                <strong>Phone:</strong>
                <div>{customer.customer_phone_number}</div>
              </div>
              <div className="mb-3">
                <strong>Status:</strong>
                <div>
                  <Badge
                    bg={
                      customer.active_customer_status ? "success" : "secondary"
                    }
                  >
                    {customer.active_customer_status ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
              <div>
                <strong>Member Since:</strong>
                <div>
                  {customer.customer_added_date
                    ? new Date(
                        customer.customer_added_date
                      ).toLocaleDateString()
                    : "N/A"}
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Quick Stats */}
          <Card className="mt-3">
            <Card.Header>
              <h5 className="mb-0">Quick Stats</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span>Vehicles:</span>
                <strong>{vehicles.length}</strong>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Total Orders:</span>
                <strong>{orders.length}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Total Spent:</span>
                <strong>
                  $
                  {orders
                    .reduce(
                      (total, order) =>
                        total + (parseFloat(order.order_total_price) || 0),
                      0
                    )
                    .toFixed(2)}
                </strong>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Vehicles and Orders */}
        <Col lg={8}>
          {/* Vehicles */}
          <Card className="mb-4">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Vehicles</h5>
              <Button
                variant="outline-primary"
                size="sm"
                onClick={() => setShowAddVehicleModal(true)}
              >
                <i className="fas fa-plus me-1"></i>
                Add Vehicle
              </Button>
            </Card.Header>
            <Card.Body>
              {vehicles.length > 0 ? (
                <div className="table-responsive">
                  <Table>
                    <thead>
                      <tr>
                        <th>Vehicle</th>
                        <th>Type</th>
                        <th>Color</th>
                        <th>License</th>
                        <th>Mileage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vehicles.map((vehicle) => (
                        <tr key={vehicle.vehicle_id}>
                          <td>
                            <strong>
                              {vehicle.vehicle_year} {vehicle.vehicle_make}{" "}
                              {vehicle.vehicle_model}
                            </strong>
                          </td>
                          <td>{vehicle.vehicle_type}</td>
                          <td>{vehicle.vehicle_color}</td>
                          <td>{vehicle.vehicle_tag}</td>
                          <td>
                            {vehicle.vehicle_mileage.toLocaleString()} miles
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-4">
                  <i className="fas fa-car fa-3x text-muted mb-3"></i>
                  <h5>No vehicles</h5>
                  <p className="text-muted">
                    This customer hasn't added any vehicles yet.
                  </p>
                  <Button
                    variant="primary"
                    onClick={() => setShowAddVehicleModal(true)}
                  >
                    Add First Vehicle
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Order History */}
          <Card>
            <Card.Header>
              <h5 className="mb-0">Order History</h5>
            </Card.Header>
            <Card.Body>
              {orders.length > 0 ? (
                <div className="table-responsive">
                  <Table>
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Date</th>
                        <th>Vehicle</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.order_id}>
                          <td>
                            <Link
                              to={`/admin/order/${order.order_hash}/edit`}
                              className="text-decoration-none"
                            >
                              #{order.order_id}
                            </Link>
                          </td>
                          <td>
                            {new Date(order.order_date).toLocaleDateString()}
                          </td>
                          <td>
                            {order.vehicle_year} {order.vehicle_make}{" "}
                            {order.vehicle_model}
                          </td>
                          <td>
                            $
                            {parseFloat(order.order_total_price || 0).toFixed(
                              2
                            )}
                          </td>
                          <td>{getStatusBadge(order.order_status)}</td>
                          <td>
                            <Button
                              as={Link}
                              to={`/admin/order/${order.order_hash}/edit`}
                              variant="outline-primary"
                              size="sm"
                            >
                              View
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-4">
                  <i className="fas fa-clipboard-list fa-3x text-muted mb-3"></i>
                  <h5>No orders</h5>
                  <p className="text-muted">
                    This customer hasn't placed any orders yet.
                  </p>
                  <Button as={Link} to="/admin/order" variant="primary">
                    Create First Order
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Add Vehicle Modal */}
      <Modal
        show={showAddVehicleModal}
        onHide={() => setShowAddVehicleModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Add New Vehicle</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddVehicle}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Year *</Form.Label>
                  <Form.Control
                    type="number"
                    name="year"
                    value={vehicleFormData.year}
                    onChange={handleVehicleFormChange}
                    required
                    min={1990}
                    max={new Date().getFullYear() + 1}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Make *</Form.Label>
                  <Form.Control
                    type="text"
                    name="make"
                    value={vehicleFormData.make}
                    onChange={handleVehicleFormChange}
                    required
                    placeholder="e.g., Toyota"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Model *</Form.Label>
                  <Form.Control
                    type="text"
                    name="model"
                    value={vehicleFormData.model}
                    onChange={handleVehicleFormChange}
                    required
                    placeholder="e.g., Camry"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Type *</Form.Label>
                  <Form.Select
                    name="type"
                    value={vehicleFormData.type}
                    onChange={handleVehicleFormChange}
                    required
                  >
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="Truck">Truck</option>
                    <option value="Van">Van</option>
                    <option value="Coupe">Coupe</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="Convertible">Convertible</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Color *</Form.Label>
                  <Form.Control
                    type="text"
                    name="color"
                    value={vehicleFormData.color}
                    onChange={handleVehicleFormChange}
                    required
                    placeholder="e.g., Red"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>License Plate *</Form.Label>
                  <Form.Control
                    type="text"
                    name="tag"
                    value={vehicleFormData.tag}
                    onChange={handleVehicleFormChange}
                    required
                    placeholder="e.g., ABC123"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>VIN/Serial *</Form.Label>
                  <Form.Control
                    type="text"
                    name="serial"
                    value={vehicleFormData.serial}
                    onChange={handleVehicleFormChange}
                    required
                    placeholder="Vehicle identification number"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Mileage *</Form.Label>
                  <Form.Control
                    type="number"
                    name="mileage"
                    value={vehicleFormData.mileage}
                    onChange={handleVehicleFormChange}
                    required
                    min="0"
                    placeholder="Current mileage"
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowAddVehicleModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Add Vehicle
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default CustomerDetails;
