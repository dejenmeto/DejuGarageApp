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
import { useAuth } from "../../contexts/AuthContext";
import { employeeService } from "../../services/employee.service";
import "./style.css";

const EmployeesList = () => {
  const { employee: currentEmployee } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await employeeService.getAll();
      setEmployees(response.employees || []);
    } catch (error) {
      console.error("Error fetching employees:", error);
      setError("Failed to fetch employees");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.trim() === "") {
      fetchEmployees();
      return;
    }

    try {
      setLoading(true);
      const response = await employeeService.search(query);
      setEmployees(response.employees || []);
    } catch (error) {
      console.error("Error searching employees:", error);
      setError("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (employee) => {
    if (employee.employee_id === currentEmployee.employee_id) {
      setError("You cannot delete your own account");
      return;
    }
    setEmployeeToDelete(employee);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await employeeService.delete(employeeToDelete.employee_id);
      setEmployees(
        employees.filter(
          (emp) => emp.employee_id !== employeeToDelete.employee_id
        )
      );
      setShowDeleteModal(false);
      setEmployeeToDelete(null);
    } catch (error) {
      console.error("Error deleting employee:", error);
      setError("Failed to delete employee");
    }
  };

  const getStatusBadge = (active) => {
    return active ? (
      <Badge bg="success">Active</Badge>
    ) : (
      <Badge bg="secondary">Inactive</Badge>
    );
  };

  const getRoleBadge = (role) => {
    const roleColors = {
      Admin: "danger",
      Manager: "warning",
      Employee: "info",
    };
    return <Badge bg={roleColors[role] || "secondary"}>{role}</Badge>;
  };

  const filteredEmployees = employees.filter(
    (employee) =>
      employee.employee_first_name
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      employee.employee_last_name
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      employee.employee_email
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      employee.company_role_name
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

  if (loading && employees.length === 0) {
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
    <Container className="employees-list py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2 mb-1">Employees</h1>
              <p className="text-muted mb-0">Manage your team members</p>
            </div>
            <Button as={Link} to="/admin/add-employee" variant="primary">
              <i className="fas fa-plus me-2"></i>
              Add Employee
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
              placeholder="Search employees by name, email, or role..."
              value={searchQuery}
              onChange={handleSearch}
            />
          </InputGroup>
        </Col>
        <Col md={6} className="text-end">
          <small className="text-muted">
            Showing {filteredEmployees.length} of {employees.length} employees
          </small>
        </Col>
      </Row>

      {/* Employees Table */}
      <Card>
        <Card.Body>
          {filteredEmployees.length > 0 ? (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.employee_id}>
                    <td>
                      <div>
                        <strong>
                          {employee.employee_first_name}{" "}
                          {employee.employee_last_name}
                        </strong>
                      </div>
                    </td>
                    <td>{employee.employee_email}</td>
                    <td>{employee.employee_phone || "N/A"}</td>
                    <td>{getRoleBadge(employee.company_role_name)}</td>
                    <td>{getStatusBadge(employee.active_employee)}</td>
                    <td>
                      {employee.added_date
                        ? new Date(employee.added_date).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <Button
                          as={Link}
                          to={`/admin/employee/edit/${employee.employee_id}`}
                          variant="outline-primary"
                          size="sm"
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteClick(employee)}
                          disabled={
                            employee.employee_id === currentEmployee.employee_id
                          }
                          title={
                            employee.employee_id === currentEmployee.employee_id
                              ? "Cannot delete your own account"
                              : "Delete employee"
                          }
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
              <i className="fas fa-user-tie fa-3x text-muted mb-3"></i>
              <h5>No employees found</h5>
              <p className="text-muted mb-3">
                {searchQuery
                  ? "Try adjusting your search terms"
                  : "Get started by adding your first employee"}
              </p>
              <Button as={Link} to="/admin/add-employee" variant="primary">
                Add Employee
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
          {employeeToDelete?.employee_first_name}{" "}
          {employeeToDelete?.employee_last_name}? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteConfirm}>
            Delete Employee
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default EmployeesList;
