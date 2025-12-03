const jwt = require("jsonwebtoken");
const { pool } = require("../config/db.config");

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access token required",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Verify employee exists and is active
    const [employees] = await pool.execute(
      `SELECT e.*, ei.employee_first_name, ei.employee_last_name,
              cr.company_role_name
       FROM employee e
       LEFT JOIN employee_info ei ON e.employee_id = ei.employee_id
       LEFT JOIN employee_role er ON e.employee_id = er.employee_id
       LEFT JOIN company_roles cr ON er.company_role_id = cr.company_role_id
       WHERE e.employee_id = ? AND e.active_employee = 1`,
      [decoded.employeeId]
    );

    if (employees.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Employee not found or inactive",
      });
    }

    req.employee = employees[0];
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.employee) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!roles.includes(req.employee.company_role_name)) {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions",
      });
    }

    next();
  };
};

module.exports = { authenticateToken, authorizeRoles };
