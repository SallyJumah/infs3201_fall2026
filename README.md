# Laundry Management System

A web-based laundry management application developed with **Node.js, Express.js, and MongoDB**. The system provides separate interfaces for customers and staff, supporting order management, service tracking, and customer communication.

## Features

### Customer Features

- Secure login and session-based authentication.
- View available laundry services.
- Access a personal dashboard and track order status.
- Upload and update pickup-location images.

### Staff Features

- Staff-specific access and authorization.
- Search for customers using their phone numbers.
- View customer orders and manage all orders.
- Update order statuses through the laundry process.

### Automated Operations

- Calculate order totals, including delivery charges and minimum order adjustments.
- Generate PDF invoices when orders are marked as ready.
- Send email notifications to customers with their invoices attached.
- Manage session expiration and automatic cleanup.

## Technologies Used

- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Templating:** Handlebars
- **Authentication & Sessions:** Cookie Parser, Custom Session Management
- **File Handling:** Express File Upload
- **PDF Generation:** PDF-Lib
- **Email Notifications:** Nodemailer
- **Environment Configuration:** dotenv

## Application Structure

The application follows a layered structure to separate responsibilities:

- **Presentation Layer:** Express routes and Handlebars templates.
- **Business Layer:** Order processing, validation, pricing calculations, and application logic.
- **Persistence Layer:** MongoDB database operations and data management.
- **Session Management:** Login sessions, expiration, and session renewal.

## Installation & Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/SallyJumah/laundry-management-system.git
   cd laundry-management-system
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the project root and configure the required environment variables:

   ```env
   MONGODB_URI=your_mongodb_connection_string

   MINIMUM_ORDER_CHARGE=your_value
   FREE_DELIVERY_THRESHOLD=your_value
   DELIVERY_CHARGE=your_value

   SMTP_HOST=your_smtp_host
   SMTP_PORT=your_smtp_port
   SMTP_USER=your_email
   SMTP_PASS=your_email_password
   SMTP_FROM=your_sender_email
   ```

4. Start the application:

   ```bash
   node app.js
   ```

5. Open the application in your browser:

   ```text
   http://localhost:8000
   ```

## Security Note

Database credentials and email configuration must be stored in environment variables. Never commit `.env` files or sensitive credentials to version control.

---

**Developed by Sally Jumah**
