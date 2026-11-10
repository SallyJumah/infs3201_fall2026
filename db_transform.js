
import "dotenv/config";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db("infs3201_fall2026");

async function main() {
    try {
        await client.connect();

        const customersCol = db.collection("customers");
        const servicesCol = db.collection("services");
        const ordersCol = db.collection("orders");

        const customers = await customersCol.find({}).toArray();
        const services = await servicesCol.find({}).toArray();
        const orders = await ordersCol.find({}).toArray();

        const customerMap = new Map(
            customers.map(c => [c.customerId, c._id])
        );

        const serviceMap = new Map(
            services.map(s => [s.serviceId, s._id])
        );

        // Validate every reference before changing anything.
        for (const order of orders) {
            if (!customerMap.has(order.customerId)) {
                throw new Error(
                    `Customer reference missing in ${order.orderId}`
                );
            }

            for (const item of order.items) {
                if (!serviceMap.has(item.serviceId)) {
                    throw new Error(
                        `Service reference missing in ${order.orderId}`
                    );
                }
            }
        }

        console.log("All references are valid.");

        // Remove indexes that depend on fields being removed.
        for (const [collection, indexName] of [
            [customersCol, "customerId_1"],
            [servicesCol, "serviceId_1"],
            [ordersCol, "orderId_1"],
            [ordersCol, "customerId_1"]
        ]) {
            const indexes = await collection.indexes();
            if (indexes.some(index => index.name === indexName)) {
                await collection.dropIndex(indexName);
            }
        }

        // Convert order references to MongoDB ObjectIds.
        for (const order of orders) {
            const updatedItems = order.items.map(item => ({
                service_id: serviceMap.get(item.serviceId),
                quantity: item.quantity
            }));

            await ordersCol.updateOne(
                { _id: order._id },
                {
                    $set: {
                        customer_id: customerMap.get(order.customerId),
                        items: updatedItems
                    },
                    $unset: {
                        orderId: "",
                        customerId: ""
                    }
                }
            );
        }

        // Remove old application identifiers.
        await customersCol.updateMany(
            {},
            { $unset: { customerId: "" } }
        );

        await servicesCol.updateMany(
            {},
            { $unset: { serviceId: "" } }
        );

        // Index the new customer reference.
        await ordersCol.createIndex({ customer_id: 1 });

        console.log("Database transformation completed.");

    } catch (error) {
        console.error("Transformation failed:", error);
    } finally {
        await client.close();
    }
}

main();
