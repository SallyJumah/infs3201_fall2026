
import "dotenv/config";
import { MongoClient, ObjectId } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db("infs3201_fall2026");

async function connectToDatabase() {
    await client.connect();
    return db;
}

function toObjectId(id) {
    if (id instanceof ObjectId) 
        return id;
    if (!ObjectId.isValid(id)) 
        return null;
    return new ObjectId(id);
}

export async function findCustomer(customerId) {
    const database = await connectToDatabase();
    const _id = toObjectId(customerId);

    if (!_id) 
        return null;

    return await database.collection("customers").findOne({ _id });
}

export async function findCustomerbyPhone(phone) {
    const database = await connectToDatabase();

    return await database.collection("customers").findOne({ phone });
}

export async function findService(serviceId) {
    const database = await connectToDatabase();
    const _id = toObjectId(serviceId);

    if (!_id) 
        return null;

    return await database.collection("services").findOne({ _id });
}

export async function findAllServices() {
    const database = await connectToDatabase();
    return await database.collection("services").find({}).toArray();
}

export async function findOrder(orderId) {
    const database = await connectToDatabase();
    const _id = toObjectId(orderId);

    if (!_id) return null;

    return await database.collection("orders").findOne({ _id });
}

export async function findOrdersByCustomer(customerId) {
    const database = await connectToDatabase();
    const _id = toObjectId(customerId);

    if (!_id) 
        return [];

    return await database.collection("orders")
        .find({ customer_id: _id })
        .toArray();
}

export async function persistenceCreateOrder(order) {
    const database = await connectToDatabase();
    const result = await database.collection("orders").insertOne(order);

    return {
        ...order,
        _id: result.insertedId
    };
}

export async function persistenceUpdateOrder(order) {
    const database = await connectToDatabase();

    const result = await database.collection("orders").updateOne(
        { _id: toObjectId(order._id) },
        { $set: { status: order.status } }
    );

    if (result.matchedCount === 0) 
        return null;

    return order;
}

export async function findAllOrders() {
    const database = await connectToDatabase();
    return await database.collection("orders").find({}).toArray();
}
