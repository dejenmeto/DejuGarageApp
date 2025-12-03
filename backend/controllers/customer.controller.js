const { pool } = require("../config/db.config");
const { v4: uuidv4 } = require("uuid");

const getAllCustomers = async (req, res) => {
  try {
    const [customers] = await pool.execute(`
      SELECT 
        ci.customer_id,
        ci.customer_email,
        ci.customer_phone_number,
        ci.customer_added_date,
        ci.customer_hash,
        cinfo.customer_first_name,
        cinfo.customer_last_name,
        cinfo.active_customer_status,
        COUNT(DISTINCT cvi.vehicle_id) as vehicle_count
      FROM customer_identifier ci
      LEFT JOIN customer_info cinfo ON ci.customer_id = cinfo.customer_id
      LEFT JOIN customer_vehicle_info cvi ON ci.customer_id = cvi.customer_id
      GROUP BY ci.customer_id
      ORDER BY ci.customer_added_date DESC
    `);

    res.json({
      success: true,
      customers,
      count: customers.length,
    });
  } catch (error) {
    console.error("Get customers error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching customers",
    });
  }
};

const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    const [customers] = await pool.execute(
      `
      SELECT 
        ci.customer_id,
        ci.customer_email,
        ci.customer_phone_number,
        ci.customer_added_date,
        ci.customer_hash,
        cinfo.customer_first_name,
        cinfo.customer_last_name,
        cinfo.active_customer_status
      FROM customer_identifier ci
      LEFT JOIN customer_info cinfo ON ci.customer_id = cinfo.customer_id
      WHERE ci.customer_id = ?
    `,
      [id]
    );

    if (customers.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    res.json({
      success: true,
      customer: customers[0],
    });
  } catch (error) {
    console.error("Get customer error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching customer",
    });
  }
};

const createCustomer = async (req, res) => {
  try {
    const { email, phoneNumber, firstName, lastName, active = 1 } = req.body;

    // Check if customer already exists
    const [existing] = await pool.execute(
      "SELECT customer_id FROM customer_identifier WHERE customer_email = ?",
      [email]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Customer with this email already exists",
      });
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      const customerHash = uuidv4();

      // Create customer identifier
      const [customerResult] = await connection.execute(
        `INSERT INTO customer_identifier 
         (customer_email, customer_phone_number, customer_hash) 
         VALUES (?, ?, ?)`,
        [email, phoneNumber, customerHash]
      );

      const customerId = customerResult.insertId;

      // Create customer info
      await connection.execute(
        `INSERT INTO customer_info 
         (customer_id, customer_first_name, customer_last_name, active_customer_status) 
         VALUES (?, ?, ?, ?)`,
        [customerId, firstName, lastName, active]
      );

      await connection.commit();

      res.status(201).json({
        success: true,
        message: "Customer created successfully",
        customerId,
        customerHash,
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Create customer error:", error);
    res.status(500).json({
      success: false,
      message: "Error creating customer",
    });
  }
};

const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, phoneNumber, firstName, lastName, active } = req.body;

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Update customer identifier
      await connection.execute(
        `UPDATE customer_identifier 
         SET customer_email = ?, customer_phone_number = ? 
         WHERE customer_id = ?`,
        [email, phoneNumber, id]
      );

      // Update customer info
      await connection.execute(
        `UPDATE customer_info 
         SET customer_first_name = ?, customer_last_name = ?, active_customer_status = ? 
         WHERE customer_id = ?`,
        [firstName, lastName, active, id]
      );

      await connection.commit();

      res.json({
        success: true,
        message: "Customer updated successfully",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Update customer error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating customer",
    });
  }
};

const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if customer exists
    const [customers] = await pool.execute(
      "SELECT customer_id FROM customer_identifier WHERE customer_id = ?",
      [id]
    );

    if (customers.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // Soft delete
    await pool.execute(
      "UPDATE customer_info SET active_customer_status = 0 WHERE customer_id = ?",
      [id]
    );

    res.json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    console.error("Delete customer error:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting customer",
    });
  }
};

const searchCustomers = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const searchTerm = `%${query}%`;

    const [customers] = await pool.execute(
      `
      SELECT 
        ci.customer_id,
        ci.customer_email,
        ci.customer_phone_number,
        ci.customer_added_date,
        cinfo.customer_first_name,
        cinfo.customer_last_name,
        cinfo.active_customer_status
      FROM customer_identifier ci
      LEFT JOIN customer_info cinfo ON ci.customer_id = cinfo.customer_id
      WHERE ci.customer_email LIKE ? 
         OR ci.customer_phone_number LIKE ?
         OR cinfo.customer_first_name LIKE ? 
         OR cinfo.customer_last_name LIKE ?
      ORDER BY ci.customer_added_date DESC
    `,
      [searchTerm, searchTerm, searchTerm, searchTerm]
    );

    res.json({
      success: true,
      customers,
      count: customers.length,
    });
  } catch (error) {
    console.error("Search customers error:", error);
    res.status(500).json({
      success: false,
      message: "Error searching customers",
    });
  }
};

const getCustomerVehicles = async (req, res) => {
  try {
    const { id } = req.params;

    const [vehicles] = await pool.execute(
      `
      SELECT *
      FROM customer_vehicle_info
      WHERE customer_id = ?
      ORDER BY vehicle_year DESC
    `,
      [id]
    );

    res.json({
      success: true,
      vehicles,
    });
  } catch (error) {
    console.error("Get customer vehicles error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching customer vehicles",
    });
  }
};

const addCustomerVehicle = async (req, res) => {
  try {
    const { id } = req.params;
    const { year, make, model, type, mileage, tag, serial, color } = req.body;

    const [result] = await pool.execute(
      `INSERT INTO customer_vehicle_info 
       (customer_id, vehicle_year, vehicle_make, vehicle_model, vehicle_type, vehicle_mileage, vehicle_tag, vehicle_serial, vehicle_color) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, year, make, model, type, mileage, tag, serial, color]
    );

    res.status(201).json({
      success: true,
      message: "Vehicle added successfully",
      vehicleId: result.insertId,
    });
  } catch (error) {
    console.error("Add vehicle error:", error);
    res.status(500).json({
      success: false,
      message: "Error adding vehicle",
    });
  }
};

const updateCustomerVehicle = async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const vehicleData = req.body;

    const updateFields = [];
    const updateValues = [];

    Object.keys(vehicleData).forEach((key) => {
      if (vehicleData[key] !== undefined) {
        updateFields.push(`vehicle_${key} = ?`);
        updateValues.push(vehicleData[key]);
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields to update",
      });
    }

    updateValues.push(vehicleId);

    await pool.execute(
      `UPDATE customer_vehicle_info SET ${updateFields.join(
        ", "
      )} WHERE vehicle_id = ?`,
      updateValues
    );

    res.json({
      success: true,
      message: "Vehicle updated successfully",
    });
  } catch (error) {
    console.error("Update vehicle error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating vehicle",
    });
  }
};

const deleteCustomerVehicle = async (req, res) => {
  try {
    const { vehicleId } = req.params;

    await pool.execute(
      "DELETE FROM customer_vehicle_info WHERE vehicle_id = ?",
      [vehicleId]
    );

    res.json({
      success: true,
      message: "Vehicle deleted successfully",
    });
  } catch (error) {
    console.error("Delete vehicle error:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting vehicle",
    });
  }
};

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  searchCustomers,
  getCustomerVehicles,
  addCustomerVehicle,
  updateCustomerVehicle,
  deleteCustomerVehicle,
};
