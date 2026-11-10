import "dotenv/config"
import { MongoClient } from "mongodb"

const client = new MongoClient(process.env.MONGODB_URI)
const db = client.db("infs3201_fall2026")

async function connectToDatabase() {
    await client.connect()
    return db
}

export async function findCustomer(customerId) {
    const database = await connectToDatabase()
    return await database.collection("customers").findOne({ customerId: customerId })
}

export async function findCustomerbyPhone(phone){
    const database = await connectToDatabase()
    return await database.collection("customers").findOne({ phone: phone })

}

export async function findService(serviceId) {
    const database = await connectToDatabase()
    return await database.collection("services").findOne({ serviceId: serviceId })
}

export async function findAllServices() {
    const database = await connectToDatabase()
    return await database.collection("services").find({}).toArray()
}

export async function findOrder(orderId) {
    const database = await connectToDatabase()
    return await database.collection("orders").findOne({ orderId: orderId })
}

export async function findOrdersByCustomer(customerId) {
    const database = await connectToDatabase()
    return await database.collection("orders")
        .find({ customerId: customerId })
        .toArray()
}

export async function persistenceCreateOrder(order) {
    const database = await connectToDatabase()
    await database.collection("orders").insertOne(order)
}

export async function persistenceUpdateOrder(order) {
    const database = await connectToDatabase()
    const result = await database.collection("orders").updateOne(
        { orderId: order.orderId },
        { $set: { status: order.status } }
    )

    if (result.matchedCount === 0) {
        return null
    }

    return order
}

export async function getMaxOrderId() {
    const database = await connectToDatabase()

    const order = await database.collection("orders")
        .find({})
        .sort({ orderId: -1 })
        .limit(1)
        .next()

    if (order === null) {
        return 0
    }

    return Number(order.orderId.slice(1))
}

export async function findAllOrders() {
    const database = await connectToDatabase();
    return await database.collection("orders").find({}).toArray();
}