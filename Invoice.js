
import { PDFDocument, StandardFonts } from "pdf-lib";
import fs from "fs/promises";
import * as business from "./Business.js";

/**
 * Generates a PDF invoice for an order.
 * Gets customer information, service details and total amount
 * using the existing business logic.
 * Saves the hand-generated PDF in the evidence folder.
 * @param {Object} order The order to generate an invoice for.
 * @returns {Promise<void>} A promise that completes when the PDF is saved.
 */
export async function generateInvoice(order) {

    const customer = await business.BusinessFindCustomer(order.customer_id);
    const services = await business.getOrderServiceDetails(order);
    const totals = await business.calculateOrderTotal(order);

    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595, 842]);
    const font = await pdf.embedFont(StandardFonts.Helvetica);

    let y = 780;

    page.drawText("Laundry Invoice", {
        x: 50,
        y: y,
        size: 20,
        font: font
    });

    y = y - 25;

    page.drawText("Hand-Generated Version", {
        x: 50,
        y: y,
        size: 12,
        font: font
    });

    y = y - 40;

    page.drawText("Order Number: " + order._id, {
        x: 50,
        y: y,
        size: 12,
        font: font
    });

    y = y - 25;

    page.drawText("Customer: " + customer.name, {
        x: 50,
        y: y,
        size: 12,
        font: font
    });

    y = y - 40;

    for (let service of services) {
        page.drawText(
            service.serviceName + " - Quantity: " +
            service.quantity + " - Unit Price: " +
            service.unitPrice + " - Total: " +
            service.lineTotal,
            {
                x: 50,
                y: y,
                size: 11,
                font: font
            }
        );

        y = y - 25;
    }

    y = y - 20;

    page.drawText("Total Amount: " + totals.finalTotal, {
        x: 50,
        y: y,
        size: 14,
        font: font
    });

    const pdfBytes = await pdf.save();

    await fs.writeFile(
        "evidence/hand-generated-invoice.pdf",
        pdfBytes
    );
}
