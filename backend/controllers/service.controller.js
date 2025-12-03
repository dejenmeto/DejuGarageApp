const { pool } = require("../config/db.config");

const getAllServices = async (req, res) => {
  try {
    const [services] = await pool.execute(`
      SELECT * FROM common_services 
      ORDER BY service_name ASC
    `);

    res.json({
      success: true,
      services,
      count: services.length,
    });
  } catch (error) {
    console.error("Get services error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching services",
    });
  }
};

const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;

    const [services] = await pool.execute(
      "SELECT * FROM common_services WHERE service_id = ?",
      [id]
    );

    if (services.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.json({
      success: true,
      service: services[0],
    });
  } catch (error) {
    console.error("Get service error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching service",
    });
  }
};

const createService = async (req, res) => {
  try {
    const { name, description, price, estimatedDuration } = req.body;

    const [result] = await pool.execute(
      `INSERT INTO common_services 
       (service_name, service_description, service_price, estimated_duration) 
       VALUES (?, ?, ?, ?)`,
      [name, description, price, estimatedDuration]
    );

    res.status(201).json({
      success: true,
      message: "Service created successfully",
      serviceId: result.insertId,
    });
  } catch (error) {
    console.error("Create service error:", error);
    res.status(500).json({
      success: false,
      message: "Error creating service",
    });
  }
};

const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, estimatedDuration } = req.body;

    await pool.execute(
      `UPDATE common_services 
       SET service_name = ?, service_description = ?, service_price = ?, estimated_duration = ? 
       WHERE service_id = ?`,
      [name, description, price, estimatedDuration, id]
    );

    res.json({
      success: true,
      message: "Service updated successfully",
    });
  } catch (error) {
    console.error("Update service error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating service",
    });
  }
};

const deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if service is used in any orders
    const [orders] = await pool.execute(
      "SELECT order_service_id FROM order_services WHERE service_id = ? LIMIT 1",
      [id]
    );

    if (orders.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete service. It is being used in existing orders.",
      });
    }

    await pool.execute("DELETE FROM common_services WHERE service_id = ?", [
      id,
    ]);

    res.json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    console.error("Delete service error:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting service",
    });
  }
};

const searchServices = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const searchTerm = `%${query}%`;

    const [services] = await pool.execute(
      `SELECT * FROM common_services 
       WHERE service_name LIKE ? OR service_description LIKE ?
       ORDER BY service_name ASC`,
      [searchTerm, searchTerm]
    );

    res.json({
      success: true,
      services,
      count: services.length,
    });
  } catch (error) {
    console.error("Search services error:", error);
    res.status(500).json({
      success: false,
      message: "Error searching services",
    });
  }
};

module.exports = {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  searchServices,
};
