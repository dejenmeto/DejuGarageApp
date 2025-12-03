import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  Spinner,
  ListGroup,
  Badge,
  Modal,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { orderService } from "../../services/order.service";
import { customerService } from "../../services/customer.service";
import { serviceService } from "../../services/service.service";
import { employeeService } from "../../services/employee.service";
import "./style.css";

const AddOrder = () => {
  const navigate = useNavigate();
  const { employee } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState("");
  const [selectedServices, setSelectedServices] = useState([]);
  const [showCustomerModal, setShowCustomerModal] = useState(false);

  const [formData, setFormData] = useState({
    customerId: "",
    vehicleId: "",
    employeeId: "",
    estimatedCompletion: "",
    additionalRequest: "",
    internalNotes: "",
    customerNotes: "",
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setFetching(true);
      const [customersRes, servicesRes, employeesRes] = await Promise.all([
        customerService.getAll(),
        serviceService.getAll(),
        employeeService.getAll(),
      ]);

      setCustomers(customersRes.customers || []);
      setServices(servicesRes.services || []);
      setEmployees(employeesRes.employees || []);

      // Set current employee as default
      if (employee) {
        setFormData((prev) => ({ ...prev, employeeId: employee.employee_id }));
      }
    } catch (error) {
      console.error("Error fetching initial data:", error);
      setError("Failed to load required data");
    } finally {
      setFetching(false);
    }
  };

  const handleCustomerSelect = async (customerId) => {
    const customer = customers.find((c) => c.customer_id == customerId);
    setSelectedCustomer(customer);
    setFormData((prev) => ({ ...prev, customerId }));

    if (customer) {
      try {
        const vehiclesRes = await customerService.getVehicles(customerId);
        const vehicles = vehiclesRes.vehicles || [];
        if (vehicles.length > 0) {
          setSelectedVehicle(vehicles[0].vehicle_id);
          setFormData((prev) => ({
            ...prev,
            vehicleId: vehicles[0].vehicle_id,
          }));
        }
      } catch (error) {
        console.error("Error fetching vehicles:", error);
      }
    }
  };

  const handleServiceToggle = (service) => {
    const isSelected = selectedServices.find(
      (s) => s.service_id === service.service_id
    );
    if (isSelected) {
      setSelectedServices(
        selectedServices.filter((s) => s.service_id !== service.service_id)
      );
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  const calculateTotal = () => {
    return selectedServices.reduce(
      (total, service) => total + (parseFloat(service.service_price) || 0),
      0
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.customerId) {
      setError("Please select a customer");
      return;
    }

    if (!formData.vehicleId) {
      setError("Please select a vehicle");
      return;
    }

    if (selectedServices.length === 0) {
      setError("Please select at least one service");
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        customerId: parseInt(formData.customerId),
        vehicleId: parseInt(formData.vehicleId),
        employeeId: parseInt(formData.employeeId),
        services: selectedServices.map((s) => s.service_id),
        totalPrice: calculateTotal(),
        estimatedCompletion: formData.estimatedCompletion,
        additionalRequest: formData.additionalRequest,
        internalNotes: formData.internalNotes,
        customerNotes: formData.customerNotes,
      };

      const response = await orderService.create(orderData);

      navigate("/admin/orders", {
        state: {
          message: `Order created successfully! Order #${response.orderId}`,
          orderHash: response.orderHash,
        },
      });
    } catch (error) {
      console.error("Error creating order:", error);
      setError(error.response?.data?.message || "Failed to create order");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (fetching) {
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
    <Container className="add-order py-4">
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 className="h2 mb-1">Create New Order</h1>
              <p className="text-muted mb-0">
                Create a new service order for a customer
              </p>
            </div>
            <Button
              variant="outline-secondary"
              onClick={() => navigate("/admin/orders")}
            >
              Back to Orders
            </Button>
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          <Form onSubmit={handleSubmit}>
            <Row>
              {/* Customer and Vehicle Selection */}
              <Col lg={6}>
                <Card className="mb-4">
                  <Card.Header>
                    <h5 className="mb-0">Customer & Vehicle</h5>
                  </Card.Header>
                  <Card.Body>
                    <Form.Group className="mb-3">
                      <Form.Label>Select Customer *</Form.Label>
                      <Form.Select
                        name="customerId"
                        value={formData.customerId}
                        onChange={(e) => handleCustomerSelect(e.target.value)}
                        required
                      >
                        <option value="">Choose a customer...</option>
                        {customers
                          .filter((c) => c.active_customer_status)
                          .map((customer) => (
                            <option
                              key={customer.customer_id}
                              value={customer.customer_id}
                            >
                              {customer.customer_first_name}{" "}
                              {customer.customer_last_name} -{" "}
                              {customer.customer_email}
                            </option>
                          ))}
                      </Form.Select>
                      <div className="text-end mt-1">
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => setShowCustomerModal(true)}
                        >
                          Can't find customer? Add new
                        </Button>
                      </div>
                    </Form.Group>

                    {selectedCustomer && (
                      <Form.Group className="mb-3">
                        <Form.Label>Select Vehicle *</Form.Label>
                        <Form.Select
                          name="vehicleId"
                          value={formData.vehicleId}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Choose a vehicle...</option>
                          {/* <option value=""> car.</option> */}
                          {/* <option value="react">Toyota</option>
                          <option value="vue">Merchedis</option>
                          <option value="angular">Tata</option>
                          <option value="svelte">Svelte</option> */}
                          {selectedCustomer.vehicles?.map((vehicle) => (
                            <option
                              key={vehicle.vehicle_id}
                              value={vehicle.vehicle_id}
                            >
                              {vehicle.vehicle_year} {vehicle.vehicle_make}{" "}
                              {vehicle.vehicle_model} - {vehicle.vehicle_color}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    )}

                    <Form.Group className="mb-3">
                      <Form.Label>Assigned Employee *</Form.Label>
                      <Form.Select
                        name="employeeId"
                        value={formData.employeeId}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Choose an employee...</option>
                        {employees
                          .filter((e) => e.active_employee)
                          .map((emp) => (
                            <option
                              key={emp.employee_id}
                              value={emp.employee_id}
                            >
                              {emp.employee_first_name} {emp.employee_last_name}
                            </option>
                          ))}
                      </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Estimated Completion</Form.Label>
                      <Form.Control
                        type="datetime-local"
                        name="estimatedCompletion"
                        value={formData.estimatedCompletion}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </Card.Body>
                </Card>

                {/* Additional Information */}
                <Card>
                  <Card.Header>
                    <h5 className="mb-0">Additional Information</h5>
                  </Card.Header>
                  <Card.Body>
                    <Form.Group className="mb-3">
                      <Form.Label>Additional Requests</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        name="additionalRequest"
                        value={formData.additionalRequest}
                        onChange={handleChange}
                        placeholder="Any additional customer requests..."
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Internal Notes</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        name="internalNotes"
                        value={formData.internalNotes}
                        onChange={handleChange}
                        placeholder="Notes for internal use..."
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Customer Notes</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        name="customerNotes"
                        value={formData.customerNotes}
                        onChange={handleChange}
                        placeholder="Notes to share with customer..."
                      />
                    </Form.Group>
                  </Card.Body>
                </Card>
              </Col>

              {/* Services Selection */}
              <Col lg={6}>
                <Card className="mb-4">
                  <Card.Header className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Services</h5>
                    <Badge bg="primary">
                      {selectedServices.length} selected
                    </Badge>
                  </Card.Header>
                  <Card.Body>
                    <div className="services-list">
                      {services.map((service) => (
                        <div
                          key={service.service_id}
                          className="service-item mb-3 p-3 border rounded"
                        >
                          <Form.Check
                            type="checkbox"
                            id={`service-${service.service_id}`}
                            label={
                              <div className="d-flex justify-content-between align-items-start w-100">
                                <div>
                                  <strong>{service.service_name}</strong>
                                  <div className="text-muted small">
                                    {service.service_description}
                                  </div>
                                </div>
                                <div className="text-end">
                                  <div className="fw-bold text-primary">
                                    $
                                    {parseFloat(
                                      service.service_price || 0
                                    ).toFixed(2)}
                                  </div>
                                  <div className="text-muted small">
                                    {service.estimated_duration} min
                                  </div>
                                </div>
                              </div>
                            }
                            checked={
                              !!selectedServices.find(
                                (s) => s.service_id === service.service_id
                              )
                            }
                            onChange={() => handleServiceToggle(service)}
                          />
                        </div>
                      ))}
                    </div>

                    {services.length === 0 && (
                      <div className="text-center py-4">
                        <i className="fas fa-tools fa-3x text-muted mb-3"></i>
                        <h5>No services available</h5>
                        <p className="text-muted">
                          Add services first to create orders
                        </p>
                        <Button
                          as={Link}
                          to="/admin/add-service"
                          variant="primary"
                        >
                          Add Service
                        </Button>
                      </div>
                    )}
                  </Card.Body>
                </Card>

                {/* Order Summary */}
                <Card className="sticky-top">
                  <Card.Header>
                    <h5 className="mb-0">Order Summary</h5>
                  </Card.Header>
                  <Card.Body>
                    <ListGroup variant="flush">
                      <ListGroup.Item className="d-flex justify-content-between">
                        <span>Selected Services:</span>
                        <span>{selectedServices.length}</span>
                      </ListGroup.Item>
                      <ListGroup.Item className="d-flex justify-content-between">
                        <span>Subtotal:</span>
                        <span>${calculateTotal().toFixed(2)}</span>
                      </ListGroup.Item>
                      <ListGroup.Item className="d-flex justify-content-between">
                        <span>Tax (8.5%):</span>
                        <span>${(calculateTotal() * 0.085).toFixed(2)}</span>
                      </ListGroup.Item>
                      <ListGroup.Item className="d-flex justify-content-between fw-bold fs-5">
                        <span>Total:</span>
                        <span className="text-primary">
                          ${(calculateTotal() * 1.085).toFixed(2)}
                        </span>
                      </ListGroup.Item>
                    </ListGroup>

                    <div className="d-grid gap-2 mt-3">
                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        disabled={loading || selectedServices.length === 0}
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
                            Creating Order...
                          </>
                        ) : (
                          `Create Order - $${(calculateTotal() * 1.085).toFixed(
                            2
                          )}`
                        )}
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Form>
        </Col>
      </Row>

      {/* Add Customer Modal */}
      <Modal
        show={showCustomerModal}
        onHide={() => setShowCustomerModal(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Add New Customer</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>
            To add a new customer, please use the customer management section
            first.
          </p>
          <div className="d-flex gap-2">
            <Button
              variant="outline-secondary"
              onClick={() => setShowCustomerModal(false)}
            >
              Cancel
            </Button>
            <Button
              as={Link}
              to="/admin/add-customer"
              variant="primary"
              onClick={() => setShowCustomerModal(false)}
            >
              Go to Add Customer
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default AddOrder;
