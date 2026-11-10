# Database Conversion Documentation

## LLM Used

- **Tool:** ChatGPT
- **Model:** GPT-6
- **Purpose:** To assist with planning, writing, and checking the MongoDB database transformation script.

## Prompts Used

The following prompts summarize the requests made during the database conversion process:

1. Asked for help understanding the database identifier refactoring requirements in Assignment 4.
2. Asked for help creating a `db_transform.js` script to transform the existing MongoDB data.
3. Asked how to replace application-generated customer, service, and order identifiers with MongoDB `_id` values.
4. Asked for help updating order references so that orders use MongoDB ObjectIds for customer and service references.
5. Asked for help updating `Persistence.js` and `Business.js` to work with MongoDB `_id` values.
6. Asked for help updating the Handlebars templates to display and use MongoDB `_id` values.
7. Asked for help checking and testing the application after the database conversion.

## Database Transformation Summary

The database transformation was performed on the `infs3201_fall2026` database.

The following collections were updated:

- `customers`
- `services`
- `orders`

The transformation:

- Removed the application-generated `customerId` field from customer documents.
- Removed the application-generated `serviceId` field from service documents.
- Removed the application-generated `orderId` field from order documents.
- Updated order customer references to use MongoDB ObjectIds in the `customer_id` field.
- Updated service references inside order items to use MongoDB ObjectIds in the `service_id` field.
- Kept MongoDB's existing `_id` fields.
- Created an index on `orders.customer_id`.

## Verification

Before running the transformation, JSON backups of the three collections were exported using MongoDB Compass.

After the transformation, the application was tested. Customer lookup by phone number, customer order search, order display, and order status updates worked successfully.

**Note:** The migration script was intended to be run once. It should not be run again against the already-transformed database.