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
  Dropdown,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { orderService } from "../../services/order.service";
import "./style.css";

const OrdersList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderService.getAll();
      setOrders(response.orders || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setError("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.trim() === "") {
      fetchOrders();
      return;
    }

    try {
      setLoading(true);
      const response = await orderService.search(query);
      setOrders(response.orders || []);
    } catch (error) {
      console.error("Error searching orders:", error);
      setError("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await orderService.updateStatus(orderId, { status: newStatus });
      // Update local state
      setOrders(
        orders.map((order) =>
          order.order_id === orderId
            ? { ...order, order_status: newStatus }
            : order
        )
      );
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

  const getStatusOptions = (currentStatus) => {
    const allStatuses = [
      { id: 1, name: "Pending" },
      { id: 3, name: "In Progress" },
      { id: 2, name: "Completed" },
      { id: 4, name: "Cancelled" },
    ];

    return allStatuses.filter((status) => status.id !== currentStatus);
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customer_first_name
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      order.customer_last_name
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      order.customer_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.vehicle_make?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.vehicle_model?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.order_hash?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || order.order_status.toString() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading && orders.length === 0) {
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
    <Container className="orders-list py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2 mb-1">Service Orders</h1>
              <p className="text-muted mb-0">
                Manage and track all service orders
              </p>
            </div>
            <Button as={Link} to="/admin/order" variant="primary">
              <i className="fas fa-plus me-2"></i>
              New Order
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
              placeholder="Search orders by customer, vehicle, or order #..."
              value={searchQuery}
              onChange={handleSearch}
            />
          </InputGroup>
        </Col>
        <Col md={3}>
          <Form.Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="1">Pending</option>
            <option value="3">In Progress</option>
            <option value="2">Completed</option>
            <option value="4">Cancelled</option>
          </Form.Select>
        </Col>
        <Col md={3} className="text-end">
          <small className="text-muted">
            Showing {filteredOrders.length} of {orders.length} orders
          </small>
        </Col>
      </Row>

      {/* Orders Table */}
      <Card>
        <Card.Body>
          {filteredOrders.length > 0 ? (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Assigned To</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.order_id}>
                    <td>
                      <div>
                        <strong>
                          <Link
                            to={`/admin/order/${order.order_hash}/edit`}
                            className="text-decoration-none"
                          >
                            #{order.order_id}
                          </Link>
                        </strong>
                      </div>
                      <small className="text-muted">{order.order_hash}</small>
                    </td>
                    <td>
                      <div>
                        <strong>
                          {order.customer_first_name} {order.customer_last_name}
                        </strong>
                      </div>
                      <small className="text-muted">
                        {order.customer_email}
                      </small>
                    </td>
                    <td>
                      <div>
                        {order.vehicle_year} {order.vehicle_make}{" "}
                        {order.vehicle_model}
                      </div>
                      <small className="text-muted">
                        {order.vehicle_color}
                      </small>
                    </td>
                    <td>
                      {order.employee_first_name ? (
                        <div>
                          {order.employee_first_name} {order.employee_last_name}
                        </div>
                      ) : (
                        <span className="text-muted">Unassigned</span>
                      )}
                    </td>
                    <td>
                      <strong>
                        ${parseFloat(order.order_total_price || 0).toFixed(2)}
                      </strong>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {getStatusBadge(order.order_status)}
                        <Dropdown>
                          <Dropdown.Toggle
                            variant="outline-secondary"
                            size="sm"
                            id="status-dropdown"
                          >
                            <i className="fas fa-edit"></i>
                          </Dropdown.Toggle>
                          <Dropdown.Menu>
                            {getStatusOptions(order.order_status).map(
                              (status) => (
                                <Dropdown.Item
                                  key={status.id}
                                  onClick={() =>
                                    handleStatusUpdate(
                                      order.order_id,
                                      status.id
                                    )
                                  }
                                >
                                  Mark as {status.name}
                                </Dropdown.Item>
                              )
                            )}
                          </Dropdown.Menu>
                        </Dropdown>
                      </div>
                    </td>
                    <td>{new Date(order.order_date).toLocaleDateString()}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <Button
                          as={Link}
                          to={`/admin/order/${order.order_hash}/edit`}
                          variant="outline-primary"
                          size="sm"
                          title="Edit Order"
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        <Button
                          as={Link}
                          to={`/order/${order.order_hash}`}
                          variant="outline-info"
                          size="sm"
                          title="View Public Link"
                          target="_blank"
                        >
                          <i className="fas fa-external-link-alt"></i>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="text-center py-5">
              <i className="fas fa-clipboard-list fa-3x text-muted mb-3"></i>
              <h5>No orders found</h5>
              <p className="text-muted mb-3">
                {searchQuery || statusFilter !== "all"
                  ? "Try adjusting your search terms or filters"
                  : "Get started by creating your first service order"}
              </p>
              <Button as={Link} to="/admin/order" variant="primary">
                Create First Order
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default OrdersList;
