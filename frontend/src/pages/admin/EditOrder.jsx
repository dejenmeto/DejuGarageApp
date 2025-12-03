import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  Spinner,
  Badge,
  ListGroup,
  Tab,
  Tabs,
} from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { orderService } from "../../services/order.service";
import { serviceService } from "../../services/service.service";
import "./style.css";

const EditOrder = () => {
  const { orderHash } = useParams();
  const navigate = useNavigate();
  const { employee } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);
  const [orderServices, setOrderServices] = useState([]);
  const [allServices, setAllServices] = useState([]);
  const [activeTab, setActiveTab] = useState("details");

  const [formData, setFormData] = useState({
    estimatedCompletion: "",
    additionalRequest: "",
    internalNotes: "",
    customerNotes: "",
    additionalRequestsCompleted: false,
  });

  useEffect(() => {
    fetchOrderData();
  }, [orderHash]);

  const fetchOrderData = async () => {
    try {
      setFetching(true);
      const [orderRes, servicesRes, allServicesRes] = await Promise.all([
        orderService.getByHash(orderHash),
        orderService.getServices(orderRes?.order_id || 0),
        serviceService.getAll(),
      ]);

      const orderData = orderRes.order;
      setOrder(orderData);
      setOrderServices(servicesRes.services || []);
      setAllServices(allServicesRes.services || []);

      // Set form data from order
      if (orderData) {
        setFormData({
          estimatedCompletion:
            orderData.estimated_completion_date?.slice(0, 16) || "",
          additionalRequest: orderData.additional_request || "",
          internalNotes: orderData.notes_for_internal_use || "",
          customerNotes: orderData.notes_for_customer || "",
          additionalRequestsCompleted:
            orderData.additional_requests_completed === 1,
        });
      }
    } catch (error) {
      console.error("Error fetching order data:", error);
      setError("Failed to fetch order data");
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await orderService.update(order.order_id, {
        orderInfo: {
          totalPrice: parseFloat(order.order_total_price || 0),
          estimatedCompletion: formData.estimatedCompletion,
          additionalRequest: formData.additionalRequest,
          internalNotes: formData.internalNotes,
          customerNotes: formData.customerNotes,
          additionalRequestsCompleted: formData.additionalRequestsCompleted
            ? 1
            : 0,
        },
      });

      navigate("/admin/orders", {
        state: { message: "Order updated successfully" },
      });
    } catch (error) {
      console.error("Error updating order:", error);
      setError(error.response?.data?.message || "Failed to update order");
    } finally {
      setLoading(false);
    }
  };

  const handleServiceToggle = async (orderServiceId, completed) => {
    try {
      await orderService.updateService(orderServiceId, completed);
      // Update local state
      setOrderServices(
        orderServices.map((service) =>
          service.order_service_id === orderServiceId
            ? { ...service, service_completed: completed ? 1 : 0 }
            : service
        )
      );
    } catch (error) {
      console.error("Error updating service status:", error);
      setError("Failed to update service status");
    }
  };

  const handleAddService = async (serviceId) => {
    try {
      await orderService.addService(order.order_id, serviceId);
      fetchOrderData(); // Refresh data
    } catch (error) {
      console.error("Error adding service:", error);
      setError("Failed to add service");
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await orderService.updateStatus(order.order_id, {
        status: newStatus,
        notes: `Status updated by ${employee.employee_first_name}`,
      });
      setOrder({ ...order, order_status: newStatus });
    } catch (error) {
      console.error("Error updating order status:", error);
      setError("Failed to update order status");
    }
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

  const calculateCompletedServices = () => {
    return orderServices.filter((service) => service.service_completed === 1)
      .length;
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

  if (!order) {
    return (
      <Container className="py-4">
        <Alert variant="danger">Order not found</Alert>
        <Button onClick={() => navigate("/admin/orders")}>
          Back to Orders
        </Button>
      </Container>
    );
  }

  return (
    <Container className="edit-order py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2 mb-1">
                Order #{order.order_id}
                <Badge bg="light" text="dark" className="ms-2 fs-6">
                  {order.order_hash}
                </Badge>
              </h1>
              <p className="text-muted mb-0">
                {order.customer_first_name} {order.customer_last_name} -{" "}
                {order.vehicle_year} {order.vehicle_make} {order.vehicle_model}
              </p>
            </div>
            <div className="d-flex gap-2 align-items-center">
              {getStatusBadge(order.order_status)}
              <Button
                variant="outline-secondary"
                onClick={() => navigate("/admin/orders")}
              >
                Back to Orders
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
        <Col>
          <Card>
            <Card.Body>
              <Tabs
                activeKey={activeTab}
                onSelect={(tab) => setActiveTab(tab)}
                className="mb-3"
              >
                {/* Order Details Tab */}
                <Tab eventKey="details" title="Order Details">
                  <Form onSubmit={handleSubmit}>
                    <Row>
                      <Col lg={6}>
                        <h5 className="mb-3">Customer & Vehicle Information</h5>
                        <div className="mb-3">
                          <strong>Customer:</strong>
                          <div>
                            {order.customer_first_name}{" "}
                            {order.customer_last_name}
                          </div>
                          <div className="text-muted">
                            {order.customer_email}
                          </div>
                          <div className="text-muted">
                            {order.customer_phone_number}
                          </div>
                        </div>

                        <div className="mb-3">
                          <strong>Vehicle:</strong>
                          <div>
                            {order.vehicle_year} {order.vehicle_make}{" "}
                            {order.vehicle_model}
                          </div>
                          <div className="text-muted">
                            {order.vehicle_color} • {order.vehicle_type} •{" "}
                            {order.vehicle_mileage?.toLocaleString()} miles
                          </div>
                          <div className="text-muted">
                            License: {order.vehicle_tag} • VIN:{" "}
                            {order.vehicle_serial}
                          </div>
                        </div>

                        <div className="mb-3">
                          <strong>Order Information:</strong>
                          <div>
                            Created:{" "}
                            {new Date(order.order_date).toLocaleString()}
                          </div>
                          {order.employee_first_name && (
                            <div>
                              Assigned to: {order.employee_first_name}{" "}
                              {order.employee_last_name}
                            </div>
                          )}
                        </div>
                      </Col>

                      <Col lg={6}>
                        <h5 className="mb-3">Order Management</h5>

                        <Form.Group className="mb-3">
                          <Form.Label>Estimated Completion</Form.Label>
                          <Form.Control
                            type="datetime-local"
                            name="estimatedCompletion"
                            value={formData.estimatedCompletion}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                estimatedCompletion: e.target.value,
                              }))
                            }
                          />
                        </Form.Group>

                        <Form.Group className="mb-3">
                          <Form.Label>Additional Requests</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={3}
                            name="additionalRequest"
                            value={formData.additionalRequest}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                additionalRequest: e.target.value,
                              }))
                            }
                          />
                        </Form.Group>

                        <Form.Group className="mb-3">
                          <Form.Check
                            type="checkbox"
                            name="additionalRequestsCompleted"
                            checked={formData.additionalRequestsCompleted}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                additionalRequestsCompleted: e.target.checked,
                              }))
                            }
                            label="Additional requests completed"
                          />
                        </Form.Group>

                        <Form.Group className="mb-3">
                          <Form.Label>Internal Notes</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={2}
                            name="internalNotes"
                            value={formData.internalNotes}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                internalNotes: e.target.value,
                              }))
                            }
                          />
                        </Form.Group>

                        <Form.Group className="mb-3">
                          <Form.Label>Customer Notes</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={2}
                            name="customerNotes"
                            value={formData.customerNotes}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                customerNotes: e.target.value,
                              }))
                            }
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <div className="d-flex gap-2 justify-content-end mt-4">
                      <Button
                        variant="outline-secondary"
                        onClick={() => navigate("/admin/orders")}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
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
                            Updating...
                          </>
                        ) : (
                          "Update Order"
                        )}
                      </Button>
                    </div>
                  </Form>
                </Tab>

                {/* Services Tab */}
                <Tab
                  eventKey="services"
                  title={`Services (${orderServices.length})`}
                >
                  <Row>
                    <Col lg={8}>
                      <h5 className="mb-3">Order Services</h5>
                      {orderServices.length > 0 ? (
                        <ListGroup variant="flush">
                          {orderServices.map((service) => (
                            <ListGroup.Item
                              key={service.order_service_id}
                              className="d-flex justify-content-between align-items-center"
                            >
                              <div className="flex-grow-1">
                                <div className="d-flex justify-content-between align-items-start">
                                  <div>
                                    <h6 className="mb-1">
                                      {service.service_name}
                                    </h6>
                                    <p className="mb-1 text-muted small">
                                      {service.service_description}
                                    </p>
                                    <small className="text-primary">
                                      $
                                      {parseFloat(
                                        service.service_price || 0
                                      ).toFixed(2)}
                                    </small>
                                  </div>
                                  <Form.Check
                                    type="switch"
                                    checked={service.service_completed === 1}
                                    onChange={(e) =>
                                      handleServiceToggle(
                                        service.order_service_id,
                                        e.target.checked
                                      )
                                    }
                                    label={
                                      service.service_completed === 1
                                        ? "Completed"
                                        : "Pending"
                                    }
                                  />
                                </div>
                              </div>
                            </ListGroup.Item>
                          ))}
                        </ListGroup>
                      ) : (
                        <div className="text-center py-4">
                          <i className="fas fa-tools fa-3x text-muted mb-3"></i>
                          <h5>No services in this order</h5>
                        </div>
                      )}
                    </Col>

                    <Col lg={4}>
                      <Card>
                        <Card.Header>
                          <h6 className="mb-0">Add Services</h6>
                        </Card.Header>
                        <Card.Body>
                          <div className="services-to-add">
                            {allServices
                              .filter(
                                (service) =>
                                  !orderServices.find(
                                    (os) => os.service_id === service.service_id
                                  )
                              )
                              .map((service) => (
                                <div
                                  key={service.service_id}
                                  className="border rounded p-2 mb-2"
                                >
                                  <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                      <strong className="small">
                                        {service.service_name}
                                      </strong>
                                      <div className="text-muted small">
                                        ${service.service_price}
                                      </div>
                                    </div>
                                    <Button
                                      variant="outline-primary"
                                      size="sm"
                                      onClick={() =>
                                        handleAddService(service.service_id)
                                      }
                                    >
                                      Add
                                    </Button>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </Card.Body>
                      </Card>

                      {/* Progress Summary */}
                      <Card className="mt-3">
                        <Card.Header>
                          <h6 className="mb-0">Progress</h6>
                        </Card.Header>
                        <Card.Body>
                          <div className="text-center">
                            <div className="mb-2">
                              <strong>
                                {calculateCompletedServices()} of{" "}
                                {orderServices.length} services completed
                              </strong>
                            </div>
                            <div className="progress mb-3">
                              <div
                                className="progress-bar"
                                style={{
                                  width: `${
                                    (calculateCompletedServices() /
                                      orderServices.length) *
                                    100
                                  }%`,
                                }}
                              >
                                {Math.round(
                                  (calculateCompletedServices() /
                                    orderServices.length) *
                                    100
                                )}
                                %
                              </div>
                            </div>

                            {/* Quick Status Update Buttons */}
                            <div className="d-grid gap-2">
                              <Button
                                variant="outline-warning"
                                size="sm"
                                onClick={() => handleStatusUpdate(1)}
                                disabled={order.order_status === 1}
                              >
                                Mark as Pending
                              </Button>
                              <Button
                                variant="outline-info"
                                size="sm"
                                onClick={() => handleStatusUpdate(3)}
                                disabled={order.order_status === 3}
                              >
                                Mark In Progress
                              </Button>
                              <Button
                                variant="outline-success"
                                size="sm"
                                onClick={() => handleStatusUpdate(2)}
                                disabled={order.order_status === 2}
                              >
                                Mark Completed
                              </Button>
                            </div>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                </Tab>

                {/* Financial Tab */}
                <Tab eventKey="financial" title="Financial">
                  <Row>
                    <Col lg={6}>
                      <Card>
                        <Card.Header>
                          <h6 className="mb-0">Order Summary</h6>
                        </Card.Header>
                        <Card.Body>
                          <ListGroup variant="flush">
                            <ListGroup.Item className="d-flex justify-content-between">
                              <span>Services Subtotal:</span>
                              <span>
                                $
                                {parseFloat(
                                  order.order_total_price || 0
                                ).toFixed(2)}
                              </span>
                            </ListGroup.Item>
                            <ListGroup.Item className="d-flex justify-content-between">
                              <span>Tax (8.5%):</span>
                              <span>
                                $
                                {(
                                  parseFloat(order.order_total_price || 0) *
                                  0.085
                                ).toFixed(2)}
                              </span>
                            </ListGroup.Item>
                            <ListGroup.Item className="d-flex justify-content-between fw-bold">
                              <span>Total Amount:</span>
                              <span className="text-primary">
                                $
                                {(
                                  parseFloat(order.order_total_price || 0) *
                                  1.085
                                ).toFixed(2)}
                              </span>
                            </ListGroup.Item>
                          </ListGroup>
                        </Card.Body>
                      </Card>
                    </Col>

                    <Col lg={6}>
                      <Card>
                        <Card.Header>
                          <h6 className="mb-0">Payment Information</h6>
                        </Card.Header>
                        <Card.Body>
                          <div className="text-center text-muted py-4">
                            <i className="fas fa-credit-card fa-2x mb-3"></i>
                            <p>Payment processing integration coming soon</p>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                </Tab>
              </Tabs>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default EditOrder;
