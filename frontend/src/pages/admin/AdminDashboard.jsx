import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Table,
  Badge,
  Spinner,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { orderService } from "../../services/order.service";
import { customerService } from "../../services/customer.service";
import { employeeService } from "../../services/employee.service";
import "./style.css";

const AdminDashboard = () => {
  const { employee } = useAuth();
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalCustomers: 0,
    totalEmployees: 0,
    revenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch all data in parallel
      const [ordersRes, customersRes, employeesRes] = await Promise.all([
        orderService.getAll(),
        customerService.getAll(),
        employeeService.getAll(),
      ]);

      const orders = ordersRes.orders || [];
      const customers = customersRes.customers || [];
      const employees = employeesRes.employees || [];

      // Calculate stats
      const pendingOrders = orders.filter(
        (order) => order.order_status === 1
      ).length;
      const completedOrders = orders.filter(
        (order) => order.order_status === 2
      ).length;
      const revenue = orders.reduce(
        (total, order) => total + (parseFloat(order.order_total_price) || 0),
        0
      );

      setStats({
        totalOrders: orders.length,
        pendingOrders,
        completedOrders,
        totalCustomers: customers.length,
        totalEmployees: employees.length,
        revenue: revenue,
      });

      // Get recent orders (last 5)
      setRecentOrders(orders.slice(0, 5));
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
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
    <Container className="admin-dashboard py-4">
      {/* Welcome Section */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2 mb-1">Dashboard</h1>
              <p className="text-muted mb-0">
                Welcome back, {employee?.employee_first_name}{" "}
                {employee?.employee_last_name}
              </p>
            </div>
            <Button as={Link} to="/admin/order" variant="primary">
              Create New Order
            </Button>
          </div>
        </Col>
      </Row>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={6} lg={4} className="mb-3">
          <Card className="stat-card h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-muted mb-2">Total Orders</h6>
                  <h3 className="mb-0">{stats.totalOrders}</h3>
                </div>
                <div className="stat-icon text-primary">
                  <i className="fas fa-clipboard-list fa-2x"></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={4} className="mb-3">
          <Card className="stat-card h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-muted mb-2">Pending Orders</h6>
                  <h3 className="mb-0">{stats.pendingOrders}</h3>
                </div>
                <div className="stat-icon text-warning">
                  <i className="fas fa-clock fa-2x"></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={4} className="mb-3">
          <Card className="stat-card h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-muted mb-2">Total Revenue</h6>
                  <h3 className="mb-0">${stats.revenue.toFixed(2)}</h3>
                </div>
                <div className="stat-icon text-success">
                  <i className="fas fa-dollar-sign fa-2x"></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={4} className="mb-3">
          <Card className="stat-card h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-muted mb-2">
                    Total Customers
                  </h6>
                  <h3 className="mb-0">{stats.totalCustomers}</h3>
                </div>
                <div className="stat-icon text-info">
                  <i className="fas fa-users fa-2x"></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={4} className="mb-3">
          <Card className="stat-card h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-muted mb-2">
                    Completed Orders
                  </h6>
                  <h3 className="mb-0">{stats.completedOrders}</h3>
                </div>
                <div className="stat-icon text-success">
                  <i className="fas fa-check-circle fa-2x"></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={4} className="mb-3">
          <Card className="stat-card h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-muted mb-2">Employees</h6>
                  <h3 className="mb-0">{stats.totalEmployees}</h3>
                </div>
                <div className="stat-icon text-secondary">
                  <i className="fas fa-user-tie fa-2x"></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Orders */}
      <Row>
        <Col lg={8}>
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Recent Orders</h5>
              <Button
                as={Link}
                to="/admin/orders"
                variant="outline-primary"
                size="sm"
              >
                View All
              </Button>
            </Card.Header>
            <Card.Body>
              {recentOrders.length > 0 ? (
                <Table responsive>
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Vehicle</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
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
                          {order.customer_first_name} {order.customer_last_name}
                        </td>
                        <td>
                          {order.vehicle_year} {order.vehicle_make}{" "}
                          {order.vehicle_model}
                        </td>
                        <td>
                          ${parseFloat(order.order_total_price || 0).toFixed(2)}
                        </td>
                        <td>{getStatusBadge(order.order_status)}</td>
                        <td>
                          {new Date(order.order_date).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center py-4">
                  <i className="fas fa-clipboard-list fa-3x text-muted mb-3"></i>
                  <p className="text-muted">No orders found</p>
                  <Button as={Link} to="/admin/order" variant="primary">
                    Create First Order
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Quick Actions */}
        <Col lg={4}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Quick Actions</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Button
                  as={Link}
                  to="/admin/order"
                  variant="outline-primary"
                  className="text-start"
                >
                  <i className="fas fa-plus-circle me-2"></i>
                  Create New Order
                </Button>
                <Button
                  as={Link}
                  to="/admin/customers"
                  variant="outline-secondary"
                  className="text-start"
                >
                  <i className="fas fa-users me-2"></i>
                  Manage Customers
                </Button>
                <Button
                  as={Link}
                  to="/admin/employees"
                  variant="outline-secondary"
                  className="text-start"
                >
                  <i className="fas fa-user-tie me-2"></i>
                  Manage Employees
                </Button>
                <Button
                  as={Link}
                  to="/admin/services"
                  variant="outline-secondary"
                  className="text-start"
                >
                  <i className="fas fa-tools me-2"></i>
                  Manage Services
                </Button>
              </div>
            </Card.Body>
          </Card>

          {/* Recent Activity Placeholder */}
          <Card className="mt-3">
            <Card.Header>
              <h5 className="mb-0">Recent Activity</h5>
            </Card.Header>
            <Card.Body>
              <div className="text-center text-muted py-3">
                <i className="fas fa-chart-line fa-2x mb-2"></i>
                <p>Activity feed coming soon</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard;
