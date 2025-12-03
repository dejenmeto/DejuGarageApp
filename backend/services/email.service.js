const nodemailer = require("nodemailer");

class EmailService {
  constructor() {
    // FIXED: createTransport (not createTransporter)
    this.transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Test the transporter configuration
    this.verifyTransporter();
  }

  async verifyTransporter() {
    try {
      await this.transporter.verify();
      console.log("✅ Email transporter is ready");
    } catch (error) {
      console.error("❌ Email transporter verification failed:", error.message);
      console.log(
        "💡 Make sure EMAIL_USER and EMAIL_PASS are set in .env file"
      );
    }
  }

  async sendEmail(to, subject, html, text = "") {
    try {
      const mailOptions = {
        from: `"Dejen Garage" <${process.env.EMAIL_USER}>`,
        to,
        subject: `Dejen Garage - ${subject}`,
        text: text || this.htmlToText(html),
        html,
      };

      console.log(`📧 Attempting to send email to: ${to}`);
      const result = await this.transporter.sendMail(mailOptions);
      console.log("✅ Email sent successfully:", result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error("❌ Email sending failed:", error.message);
      return {
        success: false,
        error: error.message,
        code: error.code,
      };
    }
  }

  // Helper to convert HTML to plain text
  htmlToText(html) {
    return html
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  async sendOrderConfirmation(customerEmail, order) {
    const subject = "Service Order Confirmation";
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; }
          .header { background: #2c3e50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f8f9fa; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          .order-details { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Dejen Garage</h1>
          <h2>Service Order Confirmation</h2>
        </div>

        <p>Dear Customer,</p>
        <p>Thank you for choosing Dejen Garage! Your service order has been confirmed.</p>

        <div class="content">
          <h3>Order Details</h3>
          <div class="order-details">
            <p><strong>Order #:</strong> ${order.order_id}</p>
            <p><strong>Vehicle:</strong> ${order.vehicle_year} ${
      order.vehicle_make
    } ${order.vehicle_model}</p>
            <p><strong>Services:</strong> ${order.services.join(", ")}</p>
            <p><strong>Total Amount:</strong> $${order.total}</p>
            <p><strong>Estimated Completion:</strong> ${new Date(
              order.estimated_completion
            ).toLocaleDateString()}</p>
          </div>
        </div>

        <p>We'll notify you when your vehicle is ready for pickup.</p>
        <p>If you have any questions, please contact us at (555) 123-4567.</p>

        <div class="footer">
          <p>Thank you for choosing Dejen Garage!</p>
          <p>123 Garage Street, Automotive City</p>
          <p>Phone: (555) 123-4567 | Email: info@dejengarage.com</p>
        </div>
      </body>
      </html>
    `;

    return await this.sendEmail(customerEmail, subject, html);
  }

  async sendServiceCompletion(customerEmail, order) {
    const subject = "Your Vehicle is Ready for Pickup!";
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; }
          .header { background: #27ae60; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #e8f5e8; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          .order-details { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Dejen Garage</h1>
          <h2>Service Completed</h2>
        </div>

        <p>Dear Customer,</p>
        <p>Great news! Your vehicle service has been completed and is ready for pickup.</p>

        <div class="content">
          <h3>Service Summary</h3>
          <div class="order-details">
            <p><strong>Order #:</strong> ${order.order_id}</p>
            <p><strong>Vehicle:</strong> ${order.vehicle_year} ${
      order.vehicle_make
    } ${order.vehicle_model}</p>
            <p><strong>Completed Services:</strong> ${order.services.join(
              ", "
            )}</p>
            <p><strong>Total Amount:</strong> $${order.total}</p>
          </div>
        </div>

        <h3>Pickup Information</h3>
        <p>You can pick up your vehicle during our business hours:</p>
        <ul>
          <li><strong>Monday - Friday:</strong> 7:00 AM - 6:00 PM</li>
          <li><strong>Saturday:</strong> 8:00 AM - 4:00 PM</li>
          <li><strong>Sunday:</strong> Closed</li>
        </ul>

        <p>Please bring your driver's license and payment method when picking up your vehicle.</p>

        <div class="footer">
          <p>Thank you for your business!</p>
          <p>Dejen Garage | (555) 123-4567</p>
        </div>
      </body>
      </html>
    `;

    return await this.sendEmail(customerEmail, subject, html);
  }

  async sendStatusUpdate(customerEmail, order, status, notes = "") {
    const statusMessages = {
      1: { text: "Pending", color: "#f39c12" },
      2: { text: "Completed", color: "#27ae60" },
      3: { text: "In Progress", color: "#3498db" },
      4: { text: "Waiting for Parts", color: "#e74c3c" },
    };

    const statusInfo = statusMessages[status] || {
      text: "Unknown",
      color: "#95a5a6",
    };
    const subject = `Order Update: ${statusInfo.text}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; }
          .header { background: ${
            statusInfo.color
          }; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #e3f2fd; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          .status-details { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Dejen Garage</h1>
          <h2>Service Update</h2>
        </div>

        <p>Dear Customer,</p>
        <p>Your service order status has been updated:</p>

        <div class="content">
          <h3>Current Status</h3>
          <div class="status-details">
            <p><strong>Order #:</strong> ${order.order_id}</p>
            <p><strong>Status:</strong> <span style="color: ${
              statusInfo.color
            }; font-weight: bold;">${statusInfo.text}</span></p>
            <p><strong>Vehicle:</strong> ${order.vehicle_year} ${
      order.vehicle_make
    } ${order.vehicle_model}</p>
            ${notes ? `<p><strong>Technician Notes:</strong> ${notes}</p>` : ""}
          </div>
        </div>

        <p>We'll continue to keep you updated on the progress of your service.</p>
        <p>If you have any questions, please don't hesitate to contact us.</p>

        <div class="footer">
          <p>Dejen Garage Customer Service</p>
          <p>Phone: (555) 123-4567 | Email: info@dejengarage.com</p>
        </div>
      </body>
      </html>
    `;

    return await this.sendEmail(customerEmail, subject, html);
  }

  // Optional: Send appointment reminders
  async sendAppointmentReminder(customerEmail, appointment) {
    const subject = "Appointment Reminder";
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; }
          .header { background: #f39c12; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #fff3cd; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Dejen Garage</h1>
          <h2>Appointment Reminder</h2>
        </div>

        <p>Dear Customer,</p>
        <p>This is a friendly reminder about your upcoming appointment:</p>

        <div class="content">
          <h3>Appointment Details</h3>
          <p><strong>Date:</strong> ${new Date(
            appointment.date
          ).toLocaleDateString()}</p>
          <p><strong>Time:</strong> ${appointment.time}</p>
          <p><strong>Services:</strong> ${appointment.services.join(", ")}</p>
          <p><strong>Vehicle:</strong> ${appointment.vehicle}</p>
        </div>

        <p>Please arrive on time. If you need to reschedule, please contact us at least 2 hours in advance.</p>

        <div class="footer">
          <p>Dejen Garage | (555) 123-4567</p>
          <p>We look forward to serving you!</p>
        </div>
      </body>
      </html>
    `;

    return await this.sendEmail(customerEmail, subject, html);
  }
}

module.exports = new EmailService();
