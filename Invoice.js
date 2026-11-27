
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fs from "fs/promises";
import * as business from "./Business.js";

/**
 * Generates a redesigned PDF invoice for an order.
 * Gets customer information, service details and total amount
 * using the existing business logic.
 * Saves the redesigned PDF in the evidence folder.
 * @param {Object} order The order to generate an invoice for.
 * @returns {Promise<void>} A promise that completes when the PDF is saved.
 */
export async function generateInvoice(order) {

    const customer = await business.BusinessFindCustomer(order.customer_id);
    const services = await business.getOrderServiceDetails(order);
    const totals = await business.calculateOrderTotal(order);

    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595, 842]);

    const titleFont = await pdf.embedFont(StandardFonts.HelveticaBold);
    const font = await pdf.embedFont(StandardFonts.Helvetica);

    page.drawRectangle({
        x: 0,
        y: 700,
        width: 595,
        height: 142,
        color: rgb(0.12, 0.20, 0.30)
    });

    page.drawText("LAUNDRY INVOICE", {
        x: 50,
        y: 775,
        size: 25,
        font: titleFont,
        color: rgb(1, 1, 1)
    });

    page.drawText("LLM-Redesigned Version", {
        x: 50,
        y: 745,
        size: 11,
        font,
        color: rgb(0.85, 0.88, 0.92)
    });

    page.drawText("ORDER DETAILS", {
        x: 50,
        y: 660,
        size: 13,
        font: titleFont,
        color: rgb(0.12, 0.20, 0.30)
    });

    page.drawText("Order Number: " + order._id, {
        x: 50,
        y: 630,
        size: 11,
        font
    });

    page.drawText("Customer: " + customer.name, {
        x: 50,
        y: 605,
        size: 11,
        font
    });

    page.drawText("SERVICE DETAILS", {
        x: 50,
        y: 550,
        size: 13,
        font: titleFont,
        color: rgb(0.12, 0.20, 0.30)
    });

    page.drawRectangle({
        x: 45,
        y: 510,
        width: 505,
        height: 25,
        color: rgb(0.90, 0.93, 0.96)
    });

    page.drawText("Service", {
        x: 55,
        y: 518,
        size: 10,
        font: titleFont
    });

    page.drawText("Qty", {
        x: 300,
        y: 518,
        size: 10,
        font: titleFont
    });

    page.drawText("Unit Price", {
        x: 355,
        y: 518,
        size: 10,
        font: titleFont
    });

    page.drawText("Total", {
        x: 475,
        y: 518,
        size: 10,
        font: titleFont
    });

    let y = 485;

    for (let service of services) {
        page.drawText(service.serviceName, {
            x: 55,
            y,
            size: 10,
            font
        });

        page.drawText(String(service.quantity), {
            x: 300,
            y,
            size: 10,
            font
        });

        page.drawText(String(service.unitPrice), {
            x: 355,
            y,
            size: 10,
            font
        });

        page.drawText(String(service.lineTotal), {
            x: 475,
            y,
            size: 10,
            font
        });

        y = y - 25;
    }

    y = y - 25;

    page.drawLine({
        start: { x: 350, y: y + 15 },
        end: { x: 545, y: y + 15 },
        thickness: 1,
        color: rgb(0.75, 0.78, 0.82)
    });

    page.drawText("TOTAL AMOUNT", {
        x: 350,
        y: y - 10,
        size: 12,
        font: titleFont
    });

    page.drawText(String(totals.finalTotal), {
        x: 475,
        y: y - 35,
        size: 16,
        font: titleFont,
        color: rgb(0.12, 0.20, 0.30)
    });

    const pdfBytes = await pdf.save();

    await fs.writeFile(
        "evidence/llm-generated-invoice.pdf",
        pdfBytes
    );
}
