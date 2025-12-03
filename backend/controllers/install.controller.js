const { pool } = require("../config/db.config");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");

const checkDatabase = async (req, res) => {
  try {
    // Test database connection and check if tables exist
    const [tables] = await pool.execute("SHOW TABLES LIKE 'employee'");

    const isInstalled = tables.length > 0;

    // If installed, check if we have the admin user
    let adminExists = false;
    if (isInstalled) {
      const [adminUsers] = await pool.execute(
        `SELECT e.employee_id 
         FROM employee e 
         JOIN employee_role er ON e.employee_id = er.employee_id 
         WHERE er.company_role_id = 3 AND e.active_employee = 1 
         LIMIT 1`
      );
      adminExists = adminUsers.length > 0;
    }

    res.json({
      success: true,
      installed: isInstalled,
      adminExists: adminExists,
      message: isInstalled ? "Database is installed" : "Database not installed",
    });
  } catch (error) {
    console.error("Database check error:", error);
    res.status(500).json({
      success: false,
      installed: false,
      adminExists: false,
      message: "Error checking database status: " + error.message,
    });
  }
};

const installDatabase = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    console.log("🔧 Starting Dejen Garage Database Installation...");

    await connection.beginTransaction();

    // Drop existing tables if they exist (for clean installation)
    console.log("🗑️  Cleaning existing tables...");
    const dropQueries = [
      "DROP TABLE IF EXISTS order_status",
      "DROP TABLE IF EXISTS order_services",
      "DROP TABLE IF EXISTS order_info",
      "DROP TABLE IF EXISTS orders",
      "DROP TABLE IF EXISTS employee_role",
      "DROP TABLE IF EXISTS employee_pass",
      "DROP TABLE IF EXISTS employee_info",
      "DROP TABLE IF EXISTS employee",
      "DROP TABLE IF EXISTS common_services",
      "DROP TABLE IF EXISTS company_roles",
      "DROP TABLE IF EXISTS customer_vehicle_info",
      "DROP TABLE IF EXISTS customer_info",
      "DROP TABLE IF EXISTS customer_identifier",
    ];

    for (const query of dropQueries) {
      try {
        await connection.execute(query);
      } catch (error) {
        // Ignore errors if tables don't exist
        console.log(`⚠️  Could not drop table: ${error.message}`);
      }
    }

    // Create tables
    console.log("📊 Creating database tables...");

    // Customers tables
    await connection.execute(`
      CREATE TABLE customer_identifier (
        customer_id int(11) NOT NULL AUTO_INCREMENT,
        customer_email varchar(255) NOT NULL,
        customer_phone_number varchar(255) NOT NULL,
        customer_added_date DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        customer_hash varchar(255) NOT NULL,
        PRIMARY KEY (customer_id),
        UNIQUE (customer_email)
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created customer_identifier table");

    await connection.execute(`
      CREATE TABLE customer_info (
        customer_info_id int(11) NOT NULL AUTO_INCREMENT,
        customer_id int(11) NOT NULL, 
        customer_first_name varchar(255) NOT NULL,
        customer_last_name varchar(255) NOT NULL,
        active_customer_status int(11) DEFAULT 1,
        PRIMARY KEY (customer_info_id),
        FOREIGN KEY (customer_id) REFERENCES customer_identifier(customer_id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created customer_info table");

    await connection.execute(`
      CREATE TABLE customer_vehicle_info (
        vehicle_id int(11) NOT NULL AUTO_INCREMENT,
        customer_id int(11) NOT NULL, 
        vehicle_year int(11) NOT NULL,
        vehicle_make varchar(255) NOT NULL,
        vehicle_model varchar(255) NOT NULL,
        vehicle_type varchar(255) NOT NULL,
        vehicle_mileage int(11) NOT NULL, 
        vehicle_tag varchar(255) NOT NULL,
        vehicle_serial varchar(255) NOT NULL,
        vehicle_color varchar(255) NOT NULL,
        PRIMARY KEY (vehicle_id),
        FOREIGN KEY (customer_id) REFERENCES customer_identifier(customer_id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created customer_vehicle_info table");

    // Company tables
    await connection.execute(`
      CREATE TABLE company_roles (
        company_role_id int(11) NOT NULL AUTO_INCREMENT,
        company_role_name varchar(255) NOT NULL,
        PRIMARY KEY (company_role_id),
        UNIQUE (company_role_name)
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created company_roles table");

    await connection.execute(`
      CREATE TABLE common_services (
        service_id int(11) NOT NULL AUTO_INCREMENT,
        service_name varchar(255) NOT NULL,
        service_description TEXT,
        service_price DECIMAL(10,2) DEFAULT 0.00,
        estimated_duration INT DEFAULT 60,
        PRIMARY KEY (service_id)
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created common_services table");

    // Employee tables
    await connection.execute(`
      CREATE TABLE employee (
        employee_id int(11) NOT NULL AUTO_INCREMENT,
        employee_email varchar(255) NOT NULL,
        active_employee int(11) DEFAULT 1,
        added_date DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (employee_id), 
        UNIQUE (employee_email)
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created employee table");

    await connection.execute(`
      CREATE TABLE employee_info (
        employee_info_id int(11) NOT NULL AUTO_INCREMENT,
        employee_id int(11) NOT NULL,
        employee_first_name varchar(255) NOT NULL,
        employee_last_name varchar(255) NOT NULL,
        employee_phone varchar(255) NOT NULL,
        PRIMARY KEY (employee_info_id),
        FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created employee_info table");

    await connection.execute(`
      CREATE TABLE employee_pass (
        employee_pass_id int(11) NOT NULL AUTO_INCREMENT,
        employee_id int(11) NOT NULL,
        employee_password_hashed varchar(255) NOT NULL,
        PRIMARY KEY (employee_pass_id),
        FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created employee_pass table");

    await connection.execute(`
      CREATE TABLE employee_role (
        employee_role_id int(11) NOT NULL AUTO_INCREMENT,
        employee_id int(11) NOT NULL,
        company_role_id int(11) NOT NULL,
        PRIMARY KEY (employee_role_id),
        FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE,
        FOREIGN KEY (company_role_id) REFERENCES company_roles(company_role_id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created employee_role table");

    // Order tables
    await connection.execute(`
      CREATE TABLE orders (
        order_id int(11) NOT NULL AUTO_INCREMENT,
        employee_id int(11) NOT NULL,
        customer_id int(11) NOT NULL,
        vehicle_id int(11) NOT NULL,
        order_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        active_order int(11) DEFAULT 1,
        order_hash varchar(255) NOT NULL,
        PRIMARY KEY (order_id),
        FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE, 
        FOREIGN KEY (customer_id) REFERENCES customer_identifier(customer_id) ON DELETE CASCADE,
        FOREIGN KEY (vehicle_id) REFERENCES customer_vehicle_info(vehicle_id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created orders table");

    await connection.execute(`
      CREATE TABLE order_info (
        order_info_id int(11) NOT NULL AUTO_INCREMENT,
        order_id int(11) NOT NULL,
        order_total_price DECIMAL(10,2) NOT NULL,
        estimated_completion_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        completion_date DATETIME,
        additional_request TEXT,
        notes_for_internal_use TEXT,
        notes_for_customer TEXT,
        additional_requests_completed int(11) DEFAULT 0,
        PRIMARY KEY (order_info_id),
        FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created order_info table");

    await connection.execute(`
      CREATE TABLE order_services (
        order_service_id int(11) NOT NULL AUTO_INCREMENT,
        order_id int(11) NOT NULL,
        service_id int(11) NOT NULL,
        service_completed int(11) DEFAULT 0,
        PRIMARY KEY (order_service_id),
        FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
        FOREIGN KEY (service_id) REFERENCES common_services(service_id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created order_services table");

    await connection.execute(`
      CREATE TABLE order_status (
        order_status_id int(11) NOT NULL AUTO_INCREMENT,
        order_id int(11) NOT NULL,
        order_status int(11) DEFAULT 1,
        status_notes TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (order_status_id),
        FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
    console.log("✅ Created order_status table");

    // Insert default data
    console.log("📥 Inserting default data...");

    // Insert company roles
    await connection.execute(`
      INSERT INTO company_roles (company_role_name) VALUES 
      ('Employee'), 
      ('Manager'), 
      ('Admin')
    `);
    console.log("✅ Inserted company roles");

    // Insert common services
    await connection.execute(`
      INSERT INTO common_services (service_name, service_description, service_price, estimated_duration) VALUES 
      ('Oil Change', 'Complete oil and filter change service with premium synthetic oil', 49.99, 30),
      ('Brake Service', 'Brake pad replacement, rotor inspection, and brake fluid check', 199.99, 120),
      ('Tire Rotation', 'Tire rotation and pressure check for even wear', 29.99, 30),
      ('Engine Diagnostic', 'Complete engine diagnostic check with computer analysis', 79.99, 60),
      ('AC Service', 'Air conditioning system service and refrigerant recharge', 129.99, 90),
      ('Battery Replacement', 'Car battery testing and replacement with new battery', 149.99, 45),
      ('Transmission Service', 'Transmission fluid flush and filter replacement', 199.99, 120),
      ('Wheel Alignment', 'Four-wheel alignment for proper tire alignment', 89.99, 60),
      ('Spark Plug Replacement', 'Spark plug replacement for better engine performance', 119.99, 90),
      ('Fuel System Cleaning', 'Complete fuel system cleaning and injector service', 99.99, 60)
    `);
    console.log("✅ Inserted common services");

    // Create default admin account
    console.log("👤 Creating admin account...");
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const adminHash = uuidv4();

    // Insert admin employee
    const [adminResult] = await connection.execute(
      `INSERT INTO employee (employee_email, active_employee) VALUES (?, ?)`,
      ["admin@admin.com", 1]
    );
    const adminId = adminResult.insertId;

    // Insert admin info
    await connection.execute(
      `INSERT INTO employee_info (employee_id, employee_first_name, employee_last_name, employee_phone) VALUES (?, ?, ?, ?)`,
      [adminId, "System", "Admin", "555-0100"]
    );

    // Insert admin password
    await connection.execute(
      `INSERT INTO employee_pass (employee_id, employee_password_hashed) VALUES (?, ?)`,
      [adminId, hashedPassword]
    );

    // Assign admin role
    await connection.execute(
      `INSERT INTO employee_role (employee_id, company_role_id) VALUES (?, ?)`,
      [adminId, 3] // Admin role
    );
    console.log("✅ Created admin account");

    // Create sample customer and vehicle for testing
    console.log("👥 Creating sample customer...");
    const customerHash = uuidv4();
    const [customerResult] = await connection.execute(
      `INSERT INTO customer_identifier (customer_email, customer_phone_number, customer_hash) VALUES (?, ?, ?)`,
      ["customer@example.com", "555-1234", customerHash]
    );
    const customerId = customerResult.insertId;

    await connection.execute(
      `INSERT INTO customer_info (customer_id, customer_first_name, customer_last_name, active_customer_status) VALUES (?, ?, ?, ?)`,
      [customerId, "John", "Doe", 1]
    );

    await connection.execute(
      `INSERT INTO customer_vehicle_info (customer_id, vehicle_year, vehicle_make, vehicle_model, vehicle_type, vehicle_mileage, vehicle_tag, vehicle_serial, vehicle_color) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customerId,
        2020,
        "Toyota",
        "Camry",
        "Sedan",
        45000,
        "ABC123",
        "1HGCM82633A123456",
        "Blue",
      ]
    );
    console.log("✅ Created sample customer and vehicle");

    // Create sample order
    console.log("📋 Creating sample order...");
    const orderHash = uuidv4();
    const [orderResult] = await connection.execute(
      `INSERT INTO orders (employee_id, customer_id, vehicle_id, active_order, order_hash) VALUES (?, ?, ?, ?, ?)`,
      [adminId, customerId, 1, 1, orderHash]
    );
    const orderId = orderResult.insertId;

    await connection.execute(
      `INSERT INTO order_info (order_id, order_total_price, estimated_completion_date, additional_request, notes_for_internal_use, notes_for_customer) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        orderId,
        179.97,
        new Date(Date.now() + 24 * 60 * 60 * 1000),
        "Please check tire pressure",
        "Customer mentioned slight vibration",
        "Your vehicle will be ready tomorrow",
      ]
    );

    await connection.execute(
      `INSERT INTO order_status (order_id, order_status) VALUES (?, ?)`,
      [orderId, 1] // Pending
    );

    // Add services to order
    await connection.execute(
      `INSERT INTO order_services (order_id, service_id, service_completed) VALUES (?, ?, ?)`,
      [orderId, 1, 1] // Oil Change - completed
    );

    await connection.execute(
      `INSERT INTO order_services (order_id, service_id, service_completed) VALUES (?, ?, ?)`,
      [orderId, 3, 0] // Tire Rotation - pending
    );
    console.log("✅ Created sample order");

    await connection.commit();
    console.log("🎉 Database installation completed successfully!");

    res.json({
      success: true,
      message: "Database installed successfully with sample data",
      credentials: {
        admin: {
          email: "admin@admin.com",
          password: "admin123",
          note: "Change this password after first login!",
        },
        sampleCustomer: {
          email: "customer@example.com",
          phone: "555-1234",
        },
      },
      tablesCreated: 13,
      sampleData: {
        services: 10,
        customers: 1,
        vehicles: 1,
        orders: 1,
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("❌ Installation failed:", error);

    res.status(500).json({
      success: false,
      message: "Database installation failed: " + error.message,
      error: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  } finally {
    connection.release();
  }
};

const resetDatabase = async (req, res) => {
  try {
    // This is a dangerous operation, so we add some protection
    const { confirm } = req.body;

    if (!confirm || confirm !== "YES_RESET_DATABASE") {
      return res.status(400).json({
        success: false,
        message:
          'Safety confirmation required. Send confirm: "YES_RESET_DATABASE" in request body.',
      });
    }

    // Call the install function to reset
    await installDatabase(req, res);
  } catch (error) {
    console.error("Reset database error:", error);
    res.status(500).json({
      success: false,
      message: "Database reset failed: " + error.message,
    });
  }
};

module.exports = {
  installDatabase,
  checkDatabase,
  resetDatabase,
};
