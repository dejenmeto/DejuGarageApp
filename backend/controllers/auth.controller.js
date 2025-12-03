const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db.config"); // FIXED PATH

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find employee with role information
    const [employees] = await pool.execute(
      `SELECT e.*, ep.employee_password_hashed, ei.employee_first_name,
              ei.employee_last_name, cr.company_role_name
       FROM employee e
       LEFT JOIN employee_pass ep ON e.employee_id = ep.employee_id
       LEFT JOIN employee_info ei ON e.employee_id = ei.employee_id
       LEFT JOIN employee_role er ON e.employee_id = er.employee_id
       LEFT JOIN company_roles cr ON er.company_role_id = cr.company_role_id
       WHERE e.employee_email = ? AND e.active_employee = 1`,
      [email]
    );

    if (employees.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const employee = employees[0];

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      employee.employee_password_hashed
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        employeeId: employee.employee_id,
        email: employee.employee_email,
        role: employee.company_role_name,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    // Remove password from response
    const { employee_password_hashed, ...employeeData } = employee;

    res.json({
      success: true,
      message: "Login successful",
      token,
      employee: employeeData,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error during login",
    });
  }
};

const logout = async (req, res) => {
  res.json({
    success: true,
    message: "Logout successful",
  });
};

const getProfile = async (req, res) => {
  try {
    const { employee_password_hashed, ...employeeData } = req.employee;
    res.json({
      success: true,
      employee: employeeData,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching profile",
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const employeeId = req.employee.employee_id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required",
      });
    }

    // Get current password hash
    const [passwords] = await pool.execute(
      "SELECT employee_password_hashed FROM employee_pass WHERE employee_id = ?",
      [employeeId]
    );

    if (passwords.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      passwords[0].employee_password_hashed
    );

    if (!isCurrentPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await pool.execute(
      "UPDATE employee_pass SET employee_password_hashed = ? WHERE employee_id = ?",
      [hashedNewPassword, employeeId]
    );

    res.json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({
      success: false,
      message: "Error changing password",
    });
  }
};

module.exports = { login, logout, getProfile, changePassword };
