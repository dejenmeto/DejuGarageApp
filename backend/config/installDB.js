const mysql = require("mysql2/promise");
require("dotenv").config();

async function installDatabase() {
  let connection;
  try {
    // Connect to MySQL without selecting database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      port: process.env.DB_PORT || 3306,
    });

    console.log("🔧 Installing Dejen Garage Database...");

    // Create database
    await connection.execute(
      `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || "dejen_garage"}`
    );
    await connection.execute(`USE ${process.env.DB_NAME || "dejen_garage"}`);
    console.log("✅ Database created/selected");

    // Execute all table creation queries
    const queries = [
      // Customers tables
      `CREATE TABLE IF NOT EXISTS customer_identifier (
        customer_id int(11) NOT NULL AUTO_INCREMENT,
        customer_email varchar(255) NOT NULL,
        customer_phone_number varchar(255) NOT NULL,
        customer_added_date DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        customer_hash varchar(255) NOT NULL,
        PRIMARY KEY (customer_id),
        UNIQUE (customer_email)
      ) ENGINE=InnoDB`,

      `CREATE TABLE IF NOT EXISTS customer_info (
        customer_info_id int(11) NOT NULL AUTO_INCREMENT,
        customer_id int(11) NOT NULL, 
        customer_first_name varchar(255) NOT NULL,
        customer_last_name varchar(255) NOT NULL,
        active_customer_status int(11) DEFAULT 1,
        PRIMARY KEY (customer_info_id),
        FOREIGN KEY (customer_id) REFERENCES customer_identifier(customer_id) ON DELETE CASCADE
      ) ENGINE=InnoDB`,

      `CREATE TABLE IF NOT EXISTS customer_vehicle_info (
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
      ) ENGINE=InnoDB`,

      // Company tables
      `CREATE TABLE IF NOT EXISTS company_roles (
        company_role_id int(11) NOT NULL AUTO_INCREMENT,
        company_role_name varchar(255) NOT NULL,
        PRIMARY KEY (company_role_id),
        UNIQUE (company_role_name)
      ) ENGINE=InnoDB`,

      `CREATE TABLE IF NOT EXISTS common_services (
        service_id int(11) NOT NULL AUTO_INCREMENT,
        service_name varchar(255) NOT NULL,
        service_description TEXT,
        service_price DECIMAL(10,2) DEFAULT 0.00,
        estimated_duration INT DEFAULT 60,
        PRIMARY KEY (service_id)
      ) ENGINE=InnoDB`,

      // Employee tables
      `CREATE TABLE IF NOT EXISTS employee (
        employee_id int(11) NOT NULL AUTO_INCREMENT,
        employee_email varchar(255) NOT NULL,
        active_employee int(11) DEFAULT 1,
        added_date DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (employee_id), 
        UNIQUE (employee_email)
      ) ENGINE=InnoDB`,

      `CREATE TABLE IF NOT EXISTS employee_info (
        employee_info_id int(11) NOT NULL AUTO_INCREMENT,
        employee_id int(11) NOT NULL,
        employee_first_name varchar(255) NOT NULL,
        employee_last_name varchar(255) NOT NULL,
        employee_phone varchar(255) NOT NULL,
        PRIMARY KEY (employee_info_id),
        FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE
      ) ENGINE=InnoDB`,

      `CREATE TABLE IF NOT EXISTS employee_pass (
        employee_pass_id int(11) NOT NULL AUTO_INCREMENT,
        employee_id int(11) NOT NULL,
        employee_password_hashed varchar(255) NOT NULL,
        PRIMARY KEY (employee_pass_id),
        FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE
      ) ENGINE=InnoDB`,

      `CREATE TABLE IF NOT EXISTS employee_role (
        employee_role_id int(11) NOT NULL AUTO_INCREMENT,
        employee_id int(11) NOT NULL,
        company_role_id int(11) NOT NULL,
        PRIMARY KEY (employee_role_id),
        FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE,
        FOREIGN KEY (company_role_id) REFERENCES company_roles(company_role_id) ON DELETE CASCADE
      ) ENGINE=InnoDB`,

      // Order tables
      `CREATE TABLE IF NOT EXISTS orders (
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
      ) ENGINE=InnoDB`,

      `CREATE TABLE IF NOT EXISTS order_info (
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
      ) ENGINE=InnoDB`,

      `CREATE TABLE IF NOT EXISTS order_services (
        order_service_id int(11) NOT NULL AUTO_INCREMENT,
        order_id int(11) NOT NULL,
        service_id int(11) NOT NULL,
        service_completed int(11) DEFAULT 0,
        PRIMARY KEY (order_service_id),
        FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
        FOREIGN KEY (service_id) REFERENCES common_services(service_id) ON DELETE CASCADE
      ) ENGINE=InnoDB`,

      `CREATE TABLE IF NOT EXISTS order_status (
        order_status_id int(11) NOT NULL AUTO_INCREMENT,
        order_id int(11) NOT NULL,
        order_status int(11) DEFAULT 1,
        status_notes TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (order_status_id),
        FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
      ) ENGINE=InnoDB`,
    ];

    for (const query of queries) {
      await connection.execute(query);
      console.log(`✅ Executed: ${query.split("(")[0]}`);
    }

    // Insert default data
    await connection.execute(`
      INSERT IGNORE INTO company_roles (company_role_name) VALUES 
      ('Employee'), 
      ('Manager'), 
      ('Admin')
    `);

    await connection.execute(`
      INSERT IGNORE INTO common_services (service_name, service_description, service_price, estimated_duration) VALUES 
      ('Oil Change', 'Complete oil and filter change service', 49.99, 30),
      ('Brake Service', 'Brake pad replacement and inspection', 199.99, 120),
      ('Tire Rotation', 'Tire rotation and pressure check', 29.99, 30),
      ('Engine Diagnostic', 'Complete engine diagnostic check', 79.99, 60),
      ('AC Service', 'Air conditioning system service', 129.99, 90),
      ('Battery Replacement', 'Car battery testing and replacement', 149.99, 45)
    `);

    // Create default admin account (password: admin123)
    const hashedPassword = require("bcryptjs").hashSync("admin123", 10);

    await connection.execute(`
      INSERT IGNORE INTO employee (employee_email, active_employee) VALUES 
      ('admin@admin.com', 1)
    `);

    const [admin] = await connection.execute(
      "SELECT employee_id FROM employee WHERE employee_email = ?",
      ["admin@admin.com"]
    );

    if (admin.length > 0) {
      const adminId = admin[0].employee_id;

      //  this is the default first inserted name for frontend
      await connection.execute(
        `INSERT IGNORE INTO employee_info (employee_id, employee_first_name, employee_last_name, employee_phone) VALUES (?, ?, ?, ?)`,
        [adminId, "System", "Admin", "555-0100"]
      );

      await connection.execute(
        `INSERT IGNORE INTO employee_pass (employee_id, employee_password_hashed) VALUES (?, ?)`,
        [adminId, hashedPassword]
      );

      await connection.execute(
        `INSERT IGNORE INTO employee_role (employee_id, company_role_id) VALUES (?, ?)`,
        [adminId, 3] // Admin role
      );
    }

    console.log("🎉 Database installation completed successfully!");
    console.log("🔑 Default admin credentials: admin@admin.com / admin123");
  } catch (error) {
    console.error("❌ Installation failed:", error.message);
  } finally {
    if (connection) await connection.end();
  }
}

installDatabase();
