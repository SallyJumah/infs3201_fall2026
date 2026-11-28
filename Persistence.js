import "dotenv/config"
import { MongoClient, ObjectId } from "mongodb"

const client = new MongoClient(process.env.MONGODB_URI)
const db = client.db("Assignment5")

async function connectToDatabase() {
    await client.connect()
    return db
}

function toObjectId(id) {
    if (id instanceof ObjectId) 
        return id
    if (!ObjectId.isValid(id)) 
        return null
    return new ObjectId(id)
}

export async function findCustomer(customerId) {
    const database = await connectToDatabase()
    const _id = toObjectId(customerId)

    if (!_id) 
        return null

    return await database.collection("customers").findOne({ _id })
}

export async function findCustomerbyPhone(phone) {
    const database = await connectToDatabase()

    return await database.collection("customers").findOne({ phone })
}

export async function findService(serviceId) {
    const database = await connectToDatabase()
    const _id = toObjectId(serviceId)

    if (!_id) 
        return null

    return await database.collection("services").findOne({ _id })
}

export async function findAllServices() {
    const database = await connectToDatabase()
    return await database.collection("services").find({}).toArray()
}

export async function findOrder(orderId) {
    const database = await connectToDatabase()
    const _id = toObjectId(orderId)

    if (!_id) return null

    return await database.collection("orders").findOne({ _id })
}

export async function findOrdersByCustomer(customerId) {
    const database = await connectToDatabase()
    const _id = toObjectId(customerId)

    if (!_id) 
        return []

    return await database.collection("orders")
        .find({ customer_id: _id })
        .toArray()
}

export async function persistenceCreateOrder(order) {
    const database = await connectToDatabase()
    const result = await database.collection("orders").insertOne(order)

    return {
        ...order,
        _id: result.insertedId
    }
}

export async function persistenceUpdateOrder(order) {
    const database = await connectToDatabase()

    const result = await database.collection("orders").updateOne(
        { _id: toObjectId(order._id) },
        { $set: { status: order.status } }
    )

    if (result.matchedCount === 0) 
        return null

    return order
}

export async function findAllOrders() {
    const database = await connectToDatabase()
    return await database.collection("orders").find({}).toArray()
}

export async function findCustomerByEmail(email) {
    const database = await connectToDatabase()

    return await database.collection("customers").findOne({
        email: email
    })
}

export async function findStaffByEmail(email) {
    const database = await connectToDatabase()

    return await database.collection("staff_users").findOne({
        email: email
    })
}


/**
 * Creates a new session record
 * @param {string} sessionId the unique session identifier
 * @param {Date} expiry the session expiration date
 * @param {object} data the session data
 * @returns {Promise<object>} the created session
 */
export async function createSession(sessionId, expiry, data) {
    const database = await connectToDatabase()

    const session = {
        sessionId: sessionId,
        expiry: expiry,
        data: data
    }

    await database.collection("sessions").insertOne(session)

    return session
}

/**
 * Finds a session by its identifier
 * @param {string} sessionId the session identifier
 * @returns {Promise<object|null>} the session or null
 */
export async function findSession(sessionId) {
    const database = await connectToDatabase()

    return await database.collection("sessions").findOne({
        sessionId: sessionId
    })
}

/**
 * Extends the expiry of a session that has not yet expired
 * @param {string} sessionId the session identifier
 * @param {Date} expiry the new session expiration date
 * @returns {Promise<boolean>} true if the session was extended, false if it was not found or already expired
 */
export async function updateSessionExpiry(sessionId, expiry) {
    const database = await connectToDatabase()

    const result = await database.collection("sessions").updateOne(
        { sessionId: sessionId, expiry: { $gt: new Date() } },
        { $set: { expiry: expiry } }
    )

    return result.matchedCount > 0
}

/**
 * Deletes a session by its identifier
 * @param {string} sessionId the session identifier
 * @returns {Promise<void>}
 */
export async function deleteSession(sessionId) {
    const database = await connectToDatabase()

    await database.collection("sessions").deleteOne({
        sessionId: sessionId
    })
}

/**
 * Creates indexes for session lookup and automatic expiry
 * @returns {Promise<void>}
 */
export async function createSessionIndexes() {
    const database = await connectToDatabase()

    await database.collection("sessions").createIndex(
        { sessionId: 1 },
        { unique: true }
    )

    await database.collection("sessions").createIndex(
        { expiry: 1 },
        { expireAfterSeconds: 0 }
    )
}

/**
 * Saves the pickup image filename for a customer.
 * @param {string} customerId The customer's MongoDB ID.
 * @param {string} filename The uploaded image filename.
 * @returns {Promise<boolean>} Whether the customer was updated.
 */
export async function persistenceUpdateCustomerImage(customerId, filename) {
    const database = await connectToDatabase();

    const result = await database.collection("customers").updateOne(
        { _id: toObjectId(customerId) },
        { $set: { pickupImage: filename } }
    );

    return result.matchedCount > 0;
}

