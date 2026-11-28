import {
    findAllServices, findOrdersByCustomer, findOrder,
    persistenceUpdateOrder, findCustomer
    , findService,
    persistenceCreateOrder,
    findAllOrders,
    findCustomerbyPhone,
    findCustomerByEmail,
findStaffByEmail,
persistenceUpdateCustomerImage,

} from "./Persistence.js"
import * as session from "./Session.js"

/**
 * Gets all available laundry services.
 * @returns {Promise<Array>} The available laundry services.
 */
export async function BusinessShowServices() {
    let services = await findAllServices()
    return services
}

/**
 * Updates the status of an order.
 * @param {string} orderId The order ID.
 * @param {string} newStatus The new order status.
 * @returns {Promise<Object|string>} The updated order or an error code.
 */
export async function businessUpdateOrderStatus(orderId, newStatus) {
    let currentOrder = await findOrder(orderId)
    const validStatuses = ['Received', 'Washing', 'Ready', 'Delivered']

    if (currentOrder === null) {
        return "ORDER_NOT_FOUND"
    }

    if (newStatus === undefined) {
        return currentOrder
    }

    if (!validStatuses.includes(newStatus)) {
        return "INVALID_STATUS"
    }

    let currentSt = validStatuses.indexOf(currentOrder.status)
    let newSt = validStatuses.indexOf(newStatus)

    if (newSt <= currentSt) {
        return "INVALID_STATUS_CHANGE"
    }

    currentOrder.status = newStatus
    return persistenceUpdateOrder(currentOrder)
}


/**
 * Creates a new laundry order.
 * @param {string} customerId The customer ID.
 * @param {Array} items The order items.
 * @returns {Promise<Object|string>} The new order or an error code.
 */

export async function businessCreateNewOrder(customerId, items) {
    let customer = await findCustomer(customerId)

    if (customer === null) {
        return "CUSTOMER_NOT_FOUND"
    }

    let newItems = []

    for (let i = 0; i < items.length; i++) {
        let service = await findService(items[i].serviceId)

        if (service === null) {
            return "SERVICE_NOT_FOUND"
        }

        if (items[i].quantity <= 0 || isNaN(items[i].quantity)) {
            return "INVALID_QUANTITY"
        }

        newItems.push({
            service_id: service._id,
            quantity: items[i].quantity
        })
    }

    let orderDate = new Date().toISOString().split("T")[0]

    let newOrder = {
        customer_id: customer._id,
        orderDate: orderDate,
        status: "Received",
        items: newItems
    }

    return await persistenceCreateOrder(newOrder)
}


/**
 * Calculates the pricing details for an order.
 * @param {Object} order The order to calculate pricing for.
 * @returns {Promise<Object>} The subtotal, adjustment, delivery charge, and final total.
 */
export async function calculateOrderTotal(order) {
    let services = await findAllServices()
    let subtotal = 0

    for (let item of order.items) {
        for (let service of services) {
            if (service._id.equals(item.service_id) ) {
                subtotal = subtotal + service.price * item.quantity
                break
            }
        }
    }

    let minimumOrderAdjustment = 0
    let adjustedServiceCharge = subtotal

    if (subtotal < Number(process.env.MINIMUM_ORDER_CHARGE)) {
        minimumOrderAdjustment = Number(process.env.MINIMUM_ORDER_CHARGE) - subtotal
        adjustedServiceCharge = Number(process.env.MINIMUM_ORDER_CHARGE)
    }

    let deliveryCharge = 0

    if (subtotal < Number(process.env.FREE_DELIVERY_THRESHOLD)) {
        deliveryCharge = Number(process.env.DELIVERY_CHARGE)
    }

    let finalTotal = adjustedServiceCharge + deliveryCharge

    return {
        subtotal: subtotal,
        minimumOrderAdjustment: minimumOrderAdjustment,
        deliveryCharge: deliveryCharge,
        finalTotal: finalTotal
    }
}

/**
 * Gets all orders belonging to a customer.
 * @param {string} customerId The customer ID.
 * @returns {Promise<Array>} The customer's orders.
 */
export async function BusinessViewCustomerOrders(customerId) {
    let custOrders = await findOrdersByCustomer(customerId)
    return custOrders
}

/**
 * Finds an order by order ID.
 * @param {string} orderId The order ID.
 * @returns {Promise<Object|string>} The order or an error code.
 */
export async function BusinessViewOrder(orderId) {
    let order = await findOrder(orderId)

    if (order === null) {
        return "ORDER_NOT_FOUND"
    }

    return order
}

/**
 * Finds a customer by customer ID.
 * @param {string} customerId The customer ID.
 * @returns {Promise<Object|null>} The customer or null.
 */
export async function BusinessFindCustomer(customerId) {
    return await findCustomer(customerId)
}


/**
 * Gets service details and line totals for an order.
 * @param {Object} order The order to get service details for.
 * @returns {Promise<Array>} The service details for the order.
 */
export async function getOrderServiceDetails(order) {
    let services = await findAllServices()
    let serviceDetails = []

    for (let item of order.items) {
        for (let service of services) {
            if (service._id.equals(item.service_id) ) {
                serviceDetails.push({
                    serviceId: service._id,
                    serviceName: service.name,
                    quantity: item.quantity,
                    unitPrice: service.price,
                    lineTotal: service.price * item.quantity
                })
                break
            }
        }
    }

    return serviceDetails
}

/**
 * Gets all orders for a customer and calculates the total for each order.
 * @param {string} customerId The customer ID.
 * @returns {Promise<Array>} The customer's orders with their totals.
 */

export async function BusinessCustomerOrdersWithTotal(customerId) {
    let orders = await BusinessViewCustomerOrders(customerId)
    let ordersWithTotal = []

    for (let order of orders) {
        let price = await calculateOrderTotal(order)

        ordersWithTotal.push({
            ...order,
            total: price.finalTotal
        })
    }

    return ordersWithTotal
}


/**
 * Gets all orders and adds each customer's name.
 * @returns {Promise<Array>} All orders with customer names.
 */
export async function BusinessViewAllOrders() {
    let orders = await findAllOrders()

    for (let order of orders) {
        let customer = await findCustomer(order.customer_id)

        if (customer) {
            order.customerName = customer.name
        } else {
            order.customerName = "Unknown Customer"
        }
    }

    return orders
}

/**
 * Finds customer by phone 
 * @param {string} phone the customer phone
 * @returns {promise<object|null} the customer or null
 */

export async function businessFindCustomerByPhone(phone){
    let customer= await findCustomerbyPhone(phone)
    return customer

}

/**
 * Authenticates a customer or staff user
 * @param {string} email the user's email address
 * @param {string} password the user's password
 * @returns {Promise<object|null>} the authenticated user and role, or null if invalid
 */
export async function BusinessLoginCheck(email, password) {

    const customer = await findCustomerByEmail(email)

    if (customer && customer.password === password) {
        return {
            user: customer,
            role: "customer"
        }
    }

    const staff = await findStaffByEmail(email)

    if (staff && staff.password === password) {
        return {
            user: staff,
            role: "staff"
        }
    }

    return null
}

/**
 * Authenticates a customer or staff user and starts a session
 * @param {string} email the user's email address
 * @param {string} password the user's password
 * @returns {Promise<object|null>} the session details or null if login fails
 */
export async function BusinessLogin(email, password) {

    const loginResult = await BusinessLoginCheck(email, password)

    if (!loginResult) {
        return null
    }

    const sessionResult = await session.startSession({
        email: email,
        role: loginResult.role
    })

    return sessionResult
}

/**
 * Gets the orders (with totals) belonging to the customer with the given email.
 * @param {string} email the logged-in customer's email address
 * @returns {Promise<Array>} the customer's orders with totals, or an empty array if the customer is not found
 */
export async function BusinessGetCustomerDashboardOrders(email) {
    const customer = await findCustomerByEmail(email)

    if (!customer) {
        return []
    }

    return await BusinessCustomerOrdersWithTotal(customer._id)
}

/**
 * Updates a customer's pickup location image.
 * @param {string} customerId The customer ID.
 * @param {string} filename The image filename.
 * @returns {Promise<boolean>} Whether the update succeeded.
 */
export async function BusinessUpdateCustomerImage(customerId, filename) {
    return await persistenceUpdateCustomerImage(customerId, filename);
}

/**
 * Finds a customer using their email address.
 * @param {string} email The customer's email address.
 * @returns {Promise<Object|null>} The customer or null.
 */
export async function BusinessFindCustomerByEmail(email) {
    return await findCustomerByEmail(email);
}