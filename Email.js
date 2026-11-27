
import * as nodemailer from "nodemailer";
import "dotenv/config";

/**
 * Sends an email to the customer with the order invoice attached.
 * Uses the Ethereal SMTP configuration from environment variables.
 * @param {Object} order The order being marked as ready.
 * @param {Object} customer The customer associated with the order.
 * @returns {Promise<Object>} The result returned by Nodemailer.
 */
export async function sendReadyEmail(order, customer) {

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    let body = `
        <h1>Your Laundry is Ready!</h1>
        <p>Your laundry order is ready for collection or delivery.</p>
        <p>Order Number: ${order._id}</p>
        <p>Please find your invoice attached.</p>
    `;

    let result = await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: customer.email,
        subject: "Your Laundry Order is Ready - " + order._id,
        html: body,
        attachments: [
            {
                filename: "evidence/order-invoice.pdf",
                path: "evidence/order-invoice.pdf"
            }
        ]
    });

    console.log(result);

    return result;
}
