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
  Tab,
  Tabs,
} from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import { customerService } from "../../services/customer.service";
import "./style.css";

const EditCustomer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [vehicles, setVehicles] = useState([]);
  const [activeTab, setActiveTab] = useState("details");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    active: true,
  });

  useEffect(() => {
    fetchCustomerData();
  }, [id]);

  const fetchCustomerData = async () => {
    try {
      setFetching(true);
      const [customerRes, vehiclesRes] = await Promise.all([
        customerService.getById(id),
        customerService.getVehicles(id),
      ]);

      const customer = customerRes.customer;
      setFormData({
        firstName: customer.customer_first_name || "",
        lastName: customer.customer_last_name || "",
        email: customer.customer_email || "",
        phoneNumber: customer.customer_phone_number || "",
        active: customer.active_customer_status === 1,
      });

      setVehicles(vehiclesRes.vehicles || []);
    } catch (error) {
      console.error("Error fetching customer data:", error);
      setError("Failed to fetch customer data");
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await customerService.update(id, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        active: formData.active ? 1 : 0,
      });

      navigate("/admin/customers", {
        state: { message: "Customer updated successfully" },
      });
    } catch (error) {
      console.error("Error updating customer:", error);
      setError(error.response?.data?.message || "Failed to update customer");
    } finally {
      setLoading(false);
    }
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
    <Container className="edit-customer py-4">
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 className="h2 mb-1">
                {formData.firstName} {formData.lastName}
              </h1>
              <p className="text-muted mb-0">Edit customer information</p>
            </div>
            <Button
              variant="outline-secondary"
              onClick={() => navigate("/admin/customers")}
            >
              Back to List
            </Button>
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          <Card>
            <Card.Body>
              <Tabs
                activeKey={activeTab}
                onSelect={(tab) => setActiveTab(tab)}
                className="mb-3"
              >
                <Tab eventKey="details" title="Customer Details">
                  <Form onSubmit={handleSubmit}>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>First Name *</Form.Label>
                          <Form.Control
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Last Name *</Form.Label>
                          <Form.Control
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Form.Group className="mb-3">
                      <Form.Label>Email Address *</Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Phone Number *</Form.Label>
                      <Form.Control
                        type="tel"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-4">
                      <Form.Check
                        type="switch"
                        name="active"
                        checked={formData.active}
                        onChange={handleChange}
                        label="Active Customer"
                      />
                    </Form.Group>

                    <div className="d-flex gap-2 justify-content-end">
                      <Button
                        variant="outline-secondary"
                        onClick={() => navigate("/admin/customers")}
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
                          "Update Customer"
                        )}
                      </Button>
                    </div>
                  </Form>
                </Tab>

                <Tab
                  eventKey="vehicles"
                  title={`Vehicles (${vehicles.length})`}
                >
                  {vehicles.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Year</th>
                            <th>Make</th>
                            <th>Model</th>
                            <th>Type</th>
                            <th>Color</th>
                            <th>License Plate</th>
                            <th>Mileage</th>
                          </tr>
                        </thead>
                        <tbody>
                          {vehicles.map((vehicle) => (
                            <tr key={vehicle.vehicle_id}>
                              <td>{vehicle.vehicle_year}</td>
                              <td>{vehicle.vehicle_make}</td>
                              <td>{vehicle.vehicle_model}</td>
                              <td>{vehicle.vehicle_type}</td>
                              <td>{vehicle.vehicle_color}</td>
                              <td>{vehicle.vehicle_tag}</td>
                              <td>
                                {vehicle.vehicle_mileage.toLocaleString()} miles
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <i className="fas fa-car fa-3x text-muted mb-3"></i>
                      <h5>No vehicles found</h5>
                      <p className="text-muted">
                        This customer hasn't added any vehicles yet.
                      </p>
                    </div>
                  )}
                </Tab>
              </Tabs>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default EditCustomer;
