const bcrypt = require("bcryptjs");
const { pool } = require("../config/db.config");

const getAllEmployees = async (req, res) => {
  try {
    const [employees] = await pool.execute(`
      SELECT 
        e.employee_id,
        e.employee_email,
        e.active_employee,
        e.added_date,
        ei.employee_first_name,
        ei.employee_last_name,
        ei.employee_phone,
        cr.company_role_name
      FROM employee e
      LEFT JOIN employee_info ei ON e.employee_id = ei.employee_id
      LEFT JOIN employee_role er ON e.employee_id = er.employee_id
      LEFT JOIN company_roles cr ON er.company_role_id = cr.company_role_id
      ORDER BY e.added_date DESC
    `);

    res.json({
      success: true,
      employees,
      count: employees.length,
    });
  } catch (error) {
    console.error("Get employees error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching employees",
    });
  }
};

const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;

    const [employees] = await pool.execute(
      `
      SELECT 
        e.employee_id,
        e.employee_email,
        e.active_employee,
        e.added_date,
        ei.employee_first_name,
        ei.employee_last_name,
        ei.employee_phone,
        cr.company_role_id,
        cr.company_role_name
      FROM employee e
      LEFT JOIN employee_info ei ON e.employee_id = ei.employee_id
      LEFT JOIN employee_role er ON e.employee_id = er.employee_id
      LEFT JOIN company_roles cr ON er.company_role_id = cr.company_role_id
      WHERE e.employee_id = ?
    `,
      [id]
    );

    if (employees.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.json({
      success: true,
      employee: employees[0],
    });
  } catch (error) {
    console.error("Get employee error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching employee",
    });
  }
};

const createEmployee = async (req, res) => {
  try {
    const {
      email,
      firstName,
      lastName,
      phone,
      password,
      roleId,
      active = 1,
    } = req.body;

    // Check if employee already exists
    const [existing] = await pool.execute(
      "SELECT employee_id FROM employee WHERE employee_email = ?",
      [email]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Employee with this email already exists",
      });
    }

    // Start transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Create employee
      const [employeeResult] = await connection.execute(
        "INSERT INTO employee (employee_email, active_employee) VALUES (?, ?)",
        [email, active]
      );

      const employeeId = employeeResult.insertId;

      // Create employee info
      await connection.execute(
        `INSERT INTO employee_info (employee_id, employee_first_name, employee_last_name, employee_phone) 
         VALUES (?, ?, ?, ?)`,
        [employeeId, firstName, lastName, phone]
      );

      // Hash password and create password record
      const hashedPassword = await bcrypt.hash(password, 10);
      await connection.execute(
        "INSERT INTO employee_pass (employee_id, employee_password_hashed) VALUES (?, ?)",
        [employeeId, hashedPassword]
      );

      // Assign role
      await connection.execute(
        "INSERT INTO employee_role (employee_id, company_role_id) VALUES (?, ?)",
        [employeeId, roleId]
      );

      await connection.commit();

      res.status(201).json({
        success: true,
        message: "Employee created successfully",
        employeeId,
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Create employee error:", error);
    res.status(500).json({
      success: false,
      message: "Error creating employee",
    });
  }
};

const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, firstName, lastName, phone, roleId, active } = req.body;

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Update employee
      await connection.execute(
        "UPDATE employee SET employee_email = ?, active_employee = ? WHERE employee_id = ?",
        [email, active, id]
      );

      // Update employee info
      await connection.execute(
        `UPDATE employee_info 
         SET employee_first_name = ?, employee_last_name = ?, employee_phone = ? 
         WHERE employee_id = ?`,
        [firstName, lastName, phone, id]
      );

      // Update role
      await connection.execute(
        "UPDATE employee_role SET company_role_id = ? WHERE employee_id = ?",
        [roleId, id]
      );

      await connection.commit();

      res.json({
        success: true,
        message: "Employee updated successfully",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Update employee error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating employee",
    });
  }
};

const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if employee exists
    const [employees] = await pool.execute(
      "SELECT employee_id FROM employee WHERE employee_id = ?",
      [id]
    );

    if (employees.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Soft delete (set inactive)
    await pool.execute(
      "UPDATE employee SET active_employee = 0 WHERE employee_id = ?",
      [id]
    );

    res.json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (error) {
    console.error("Delete employee error:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting employee",
    });
  }
};

const searchEmployees = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const searchTerm = `%${query}%`;

    const [employees] = await pool.execute(
      `
      SELECT 
        e.employee_id,
        e.employee_email,
        e.active_employee,
        ei.employee_first_name,
        ei.employee_last_name,
        ei.employee_phone,
        cr.company_role_name
      FROM employee e
      LEFT JOIN employee_info ei ON e.employee_id = ei.employee_id
      LEFT JOIN employee_role er ON e.employee_id = er.employee_id
      LEFT JOIN company_roles cr ON er.company_role_id = cr.company_role_id
      WHERE e.employee_email LIKE ? 
         OR ei.employee_first_name LIKE ? 
         OR ei.employee_last_name LIKE ?
         OR ei.employee_phone LIKE ?
      ORDER BY e.added_date DESC
    `,
      [searchTerm, searchTerm, searchTerm, searchTerm]
    );

    res.json({
      success: true,
      employees,
      count: employees.length,
    });
  } catch (error) {
    console.error("Search employees error:", error);
    res.status(500).json({
      success: false,
      message: "Error searching employees",
    });
  }
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  searchEmployees,
};
