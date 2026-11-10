import {
    findAllServices, findOrdersByCustomer, findOrder,
    persistenceUpdateOrder, findCustomer
    , findService, getMaxOrderId,
    persistenceCreateOrder,
    findAllOrders,
    findCustomerbyPhone
} from "./Persistence.js";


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

    for (let i = 0; i < items.length; i++) {
        let service = await findService(items[i].serviceId)

        if (service === null) {
            return "SERVICE_NOT_FOUND"
        }

        if (items[i].quantity <= 0 || isNaN(items[i].quantity)) {
            return "INVALID_QUANTITY"
        }
    }

    let maxId = await getMaxOrderId()
    let newOrderId = maxId + 1

    let orderId = "O" + String(newOrderId).padStart(3, "0")
    let orderDate = new Date().toISOString().split("T")[0]

    let newOrder = {
        orderId: orderId,
        customerId: customerId,
        orderDate: orderDate,
        status: "Received",
        items: []
    }

    for (let i = 0; i < items.length; i++) {
        newOrder.items.push({
            serviceId: items[i].serviceId,
            quantity: items[i].quantity
        })
    }

    await persistenceCreateOrder(newOrder)
    return newOrder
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
            if (service.serviceId === item.serviceId) {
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
            if (service.serviceId === item.serviceId) {
                serviceDetails.push({
                    serviceId: service.serviceId,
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
    let orders = await BusinessViewCustomerOrders(customerId);
    let ordersWithTotal = [];

    for (let order of orders) {
        let price = await calculateOrderTotal(order);

        ordersWithTotal.push({
            ...order,
            total: price.finalTotal
        });
    }

    return ordersWithTotal;
}


/**
 * Gets all orders and adds each customer's name.
 * @returns {Promise<Array>} All orders with customer names.
 */
export async function BusinessViewAllOrders() {
    let orders = await findAllOrders();

    for (let order of orders) {
        let customer = await findCustomer(order.customerId);

        if (customer) {
            order.customerName = customer.name;
        } else {
            order.customerName = "Unknown Customer";
        }
    }

    return orders;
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


