const { pool } = require("../config/db.config");
const { v4: uuidv4 } = require("uuid");
const emailService = require("../services/email.service");

const getAllOrders = async (req, res) => {
  try {
    const [orders] = await pool.execute(`
      SELECT 
        o.order_id,
        o.order_date,
        o.active_order,
        o.order_hash,
        ci.customer_email,
        ci.customer_phone_number,
        cinfo.customer_first_name,
        cinfo.customer_last_name,
        cvi.vehicle_make,
        cvi.vehicle_model,
        cvi.vehicle_year,
        cvi.vehicle_color,
        oi.order_total_price,
        os.order_status,
        e.employee_email,
        ei.employee_first_name,
        ei.employee_last_name
      FROM orders o
      LEFT JOIN customer_identifier ci ON o.customer_id = ci.customer_id
      LEFT JOIN customer_info cinfo ON o.customer_id = cinfo.customer_id
      LEFT JOIN customer_vehicle_info cvi ON o.vehicle_id = cvi.vehicle_id
      LEFT JOIN order_info oi ON o.order_id = oi.order_id
      LEFT JOIN order_status os ON o.order_id = os.order_id
      LEFT JOIN employee e ON o.employee_id = e.employee_id
      LEFT JOIN employee_info ei ON o.employee_id = ei.employee_id
      ORDER BY o.order_date DESC
    `);

    res.json({
      success: true,
      orders,
      count: orders.length,
    });
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching orders",
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const [orders] = await pool.execute(
      `
      SELECT 
        o.*,
        ci.customer_email,
        ci.customer_phone_number,
        cinfo.customer_first_name,
        cinfo.customer_last_name,
        cvi.*,
        oi.*,
        os.order_status,
        os.status_notes,
        e.employee_email,
        ei.employee_first_name as employee_first_name,
        ei.employee_last_name as employee_last_name
      FROM orders o
      LEFT JOIN customer_identifier ci ON o.customer_id = ci.customer_id
      LEFT JOIN customer_info cinfo ON o.customer_id = cinfo.customer_id
      LEFT JOIN customer_vehicle_info cvi ON o.vehicle_id = cvi.vehicle_id
      LEFT JOIN order_info oi ON o.order_id = oi.order_id
      LEFT JOIN order_status os ON o.order_id = os.order_id
      LEFT JOIN employee e ON o.employee_id = e.employee_id
      LEFT JOIN employee_info ei ON o.employee_id = ei.employee_id
      WHERE o.order_id = ?
    `,
      [id]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      order: orders[0],
    });
  } catch (error) {
    console.error("Get order error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching order",
    });
  }
};

const getOrderByHash = async (req, res) => {
  try {
    const { hash } = req.params;

    const [orders] = await pool.execute(
      `
      SELECT 
        o.*,
        ci.customer_email,
        ci.customer_phone_number,
        cinfo.customer_first_name,
        cinfo.customer_last_name,
        cvi.*,
        oi.*,
        os.order_status,
        os.status_notes
      FROM orders o
      LEFT JOIN customer_identifier ci ON o.customer_id = ci.customer_id
      LEFT JOIN customer_info cinfo ON o.customer_id = cinfo.customer_id
      LEFT JOIN customer_vehicle_info cvi ON o.vehicle_id = cvi.vehicle_id
      LEFT JOIN order_info oi ON o.order_id = oi.order_id
      LEFT JOIN order_status os ON o.order_id = os.order_id
      WHERE o.order_hash = ?
    `,
      [hash]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      order: orders[0],
    });
  } catch (error) {
    console.error("Get order by hash error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching order",
    });
  }
};

const createOrder = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const {
      customerId,
      vehicleId,
      employeeId,
      services,
      totalPrice,
      estimatedCompletion,
      additionalRequest,
      internalNotes,
      customerNotes,
    } = req.body;

    await connection.beginTransaction();

    const orderHash = uuidv4();

    // Create order
    const [orderResult] = await connection.execute(
      `INSERT INTO orders 
       (employee_id, customer_id, vehicle_id, active_order, order_hash) 
       VALUES (?, ?, ?, 1, ?)`,
      [employeeId, customerId, vehicleId, orderHash]
    );

    const orderId = orderResult.insertId;

    // Create order info
    await connection.execute(
      `INSERT INTO order_info 
       (order_id, order_total_price, estimated_completion_date, additional_request, 
        notes_for_internal_use, notes_for_customer) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        orderId,
        totalPrice,
        estimatedCompletion,
        additionalRequest,
        internalNotes,
        customerNotes,
      ]
    );

    // Create order status
    await connection.execute(
      "INSERT INTO order_status (order_id, order_status) VALUES (?, 1)",
      [orderId]
    );

    // Add order services
    for (const serviceId of services) {
      await connection.execute(
        "INSERT INTO order_services (order_id, service_id, service_completed) VALUES (?, ?, 0)",
        [orderId, serviceId]
      );
    }

    // Get customer and vehicle details for email
    const [customerDetails] = await connection.execute(
      `
      SELECT ci.customer_email, ci.customer_first_name, cinfo.customer_first_name, cinfo.customer_last_name,
             cvi.vehicle_year, cvi.vehicle_make, cvi.vehicle_model
      FROM customer_identifier ci
      LEFT JOIN customer_info cinfo ON ci.customer_id = cinfo.customer_id
      LEFT JOIN customer_vehicle_info cvi ON cvi.vehicle_id = ?
      WHERE ci.customer_id = ?
    `,
      [vehicleId, customerId]
    );

    // Get service names for email
    const [serviceNames] = await connection.execute(
      `
      SELECT service_name FROM common_services WHERE service_id IN (?)
    `,
      [services]
    );

    await connection.commit();

    // Send order confirmation email
    if (customerDetails.length > 0 && serviceNames.length > 0) {
      const customerEmail = customerDetails[0].customer_email;
      const orderData = {
        order_id: orderId,
        vehicle_year: customerDetails[0].vehicle_year,
        vehicle_make: customerDetails[0].vehicle_make,
        vehicle_model: customerDetails[0].vehicle_model,
        services: serviceNames.map((s) => s.service_name),
        total: totalPrice,
        estimated_completion: estimatedCompletion,
      };

      try {
        await emailService.sendOrderConfirmation(customerEmail, orderData);
        console.log("✅ Order confirmation email sent");
      } catch (emailError) {
        console.error(
          "❌ Email sending failed, but order was created:",
          emailError
        );
        // Don't fail the order creation if email fails
      }
    }

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      orderId,
      orderHash,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Create order error:", error);
    res.status(500).json({
      success: false,
      message: "Error creating order: " + error.message,
    });
  } finally {
    connection.release();
  }
};

const updateOrder = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { id } = req.params;
    const orderData = req.body;

    await connection.beginTransaction();

    // Update order info if provided
    if (orderData.orderInfo) {
      const { orderInfo } = orderData;
      await connection.execute(
        `UPDATE order_info 
         SET order_total_price = ?, estimated_completion_date = ?, additional_request = ?,
             notes_for_internal_use = ?, notes_for_customer = ?, additional_requests_completed = ?
         WHERE order_id = ?`,
        [
          orderInfo.totalPrice,
          orderInfo.estimatedCompletion,
          orderInfo.additionalRequest,
          orderInfo.internalNotes,
          orderInfo.customerNotes,
          orderInfo.additionalRequestsCompleted || 0,
          id,
        ]
      );
    }

    await connection.commit();

    res.json({
      success: true,
      message: "Order updated successfully",
    });
  } catch (error) {
    await connection.rollback();
    console.error("Update order error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating order",
    });
  } finally {
    connection.release();
  }
};

const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    // Soft delete
    await pool.execute(
      "UPDATE orders SET active_order = 0 WHERE order_id = ?",
      [id]
    );

    res.json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (error) {
    console.error("Delete order error:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting order",
    });
  }
};

const searchOrders = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const searchTerm = `%${query}%`;

    const [orders] = await pool.execute(
      `
      SELECT 
        o.order_id,
        o.order_date,
        o.order_hash,
        ci.customer_email,
        cinfo.customer_first_name,
        cinfo.customer_last_name,
        cvi.vehicle_make,
        cvi.vehicle_model,
        cvi.vehicle_year,
        oi.order_total_price,
        os.order_status
      FROM orders o
      LEFT JOIN customer_identifier ci ON o.customer_id = ci.customer_id
      LEFT JOIN customer_info cinfo ON o.customer_id = cinfo.customer_id
      LEFT JOIN customer_vehicle_info cvi ON o.vehicle_id = cvi.vehicle_id
      LEFT JOIN order_info oi ON o.order_id = oi.order_id
      LEFT JOIN order_status os ON o.order_id = os.order_id
      WHERE ci.customer_email LIKE ? 
         OR cinfo.customer_first_name LIKE ? 
         OR cinfo.customer_last_name LIKE ?
         OR cvi.vehicle_make LIKE ?
         OR cvi.vehicle_model LIKE ?
         OR o.order_hash LIKE ?
      ORDER BY o.order_date DESC
    `,
      [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm]
    );

    res.json({
      success: true,
      orders,
      count: orders.length,
    });
  } catch (error) {
    console.error("Search orders error:", error);
    res.status(500).json({
      success: false,
      message: "Error searching orders",
    });
  }
};

const updateOrderStatus = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    console.log("🔧 Updating order status for order:", id);
    console.log("📝 Status data:", { status, notes });

    // Validate input
    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    await connection.beginTransaction();

    // Check if order exists
    const [orders] = await connection.execute(
      "SELECT order_id FROM orders WHERE order_id = ? AND active_order = 1",
      [id]
    );

    if (orders.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    console.log("✅ Order found, updating status...");

    // Check if status record already exists
    const [existingStatus] = await connection.execute(
      "SELECT order_status_id FROM order_status WHERE order_id = ?",
      [id]
    );

    if (existingStatus.length > 0) {
      // Update existing status
      await connection.execute(
        `UPDATE order_status 
         SET order_status = ?, status_notes = ?, updated_at = CURRENT_TIMESTAMP 
         WHERE order_id = ?`,
        [status, notes || "", id]
      );
      console.log("✅ Updated existing status record");
    } else {
      // Insert new status
      await connection.execute(
        `INSERT INTO order_status (order_id, order_status, status_notes) 
         VALUES (?, ?, ?)`,
        [id, status, notes || ""]
      );
      console.log("✅ Created new status record");
    }

    // Get customer details for email notification
    const [orderDetails] = await connection.execute(
      `
      SELECT 
        ci.customer_email,
        cinfo.customer_first_name,
        cinfo.customer_last_name,
        cvi.vehicle_year,
        cvi.vehicle_make, 
        cvi.vehicle_model,
        oi.order_total_price
      FROM orders o
      LEFT JOIN customer_identifier ci ON o.customer_id = ci.customer_id
      LEFT JOIN customer_info cinfo ON o.customer_id = cinfo.customer_id
      LEFT JOIN customer_vehicle_info cvi ON o.vehicle_id = cvi.vehicle_id
      LEFT JOIN order_info oi ON o.order_id = oi.order_id
      WHERE o.order_id = ?
    `,
      [id]
    );

    // Get services for this order
    const [orderServices] = await connection.execute(
      `
      SELECT cs.service_name
      FROM order_services os
      LEFT JOIN common_services cs ON os.service_id = cs.service_id
      WHERE os.order_id = ?
    `,
      [id]
    );

    await connection.commit();

    // Send email notifications based on status
    if (orderDetails.length > 0) {
      const customerEmail = orderDetails[0].customer_email;
      const orderData = {
        order_id: id,
        vehicle_year: orderDetails[0].vehicle_year,
        vehicle_make: orderDetails[0].vehicle_make,
        vehicle_model: orderDetails[0].vehicle_model,
        services: orderServices.map((s) => s.service_name),
        total: orderDetails[0].order_total_price,
      };

      try {
        if (status === 2) {
          // Completed
          await emailService.sendServiceCompletion(customerEmail, orderData);
          console.log("✅ Service completion email sent");
        } else if (status === 3) {
          // In Progress
          await emailService.sendStatusUpdate(
            customerEmail,
            orderData,
            status,
            notes
          );
          console.log("✅ Status update email sent");
        } else if (status === 4) {
          // Waiting for Parts
          await emailService.sendStatusUpdate(
            customerEmail,
            orderData,
            status,
            notes
          );
          console.log("✅ Status update email sent");
        }
      } catch (emailError) {
        console.error(
          "❌ Email sending failed, but status was updated:",
          emailError
        );
        // Don't fail the status update if email fails
      }
    }

    console.log("🎉 Order status updated successfully");

    res.json({
      success: true,
      message: "Order status updated successfully",
    });
  } catch (error) {
    await connection.rollback();
    console.error("❌ Update order status error:", error);
    console.error("🔴 Error details:", error.message);

    res.status(500).json({
      success: false,
      message: "Error updating order status: " + error.message,
    });
  } finally {
    connection.release();
  }
};

const getOrderServices = async (req, res) => {
  try {
    const { id } = req.params;

    const [services] = await pool.execute(
      `
      SELECT 
        os.order_service_id,
        os.service_completed,
        cs.service_id,
        cs.service_name,
        cs.service_description,
        cs.service_price
      FROM order_services os
      LEFT JOIN common_services cs ON os.service_id = cs.service_id
      WHERE os.order_id = ?
    `,
      [id]
    );

    res.json({
      success: true,
      services,
    });
  } catch (error) {
    console.error("Get order services error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching order services",
    });
  }
};

const addOrderService = async (req, res) => {
  try {
    const { id } = req.params;
    const { serviceId } = req.body;

    await pool.execute(
      "INSERT INTO order_services (order_id, service_id, service_completed) VALUES (?, ?, 0)",
      [id, serviceId]
    );

    res.status(201).json({
      success: true,
      message: "Service added to order successfully",
    });
  } catch (error) {
    console.error("Add order service error:", error);
    res.status(500).json({
      success: false,
      message: "Error adding service to order",
    });
  }
};

const updateOrderService = async (req, res) => {
  try {
    const { serviceId } = req.params;
    const { completed } = req.body;

    await pool.execute(
      "UPDATE order_services SET service_completed = ? WHERE order_service_id = ?",
      [completed ? 1 : 0, serviceId]
    );

    res.json({
      success: true,
      message: "Order service updated successfully",
    });
  } catch (error) {
    console.error("Update order service error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating order service",
    });
  }
};

module.exports = {
  getAllOrders,
  getOrderById,
  getOrderByHash,
  createOrder,
  updateOrder,
  deleteOrder,
  searchOrders,
  updateOrderStatus,
  addOrderService,
  updateOrderService,
  getOrderServices,
};
