import {
    findAllServices, findOrdersByCustomer, findOrder,
    persistenceUpdateOrder, findCustomer, findService, getMaxOrderId,
    persistenceCreateOrder
    
} from "./Persistence.js";


export async function BusinessShowServices() {
    let services = await findAllServices()
    return services
}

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


export async function calculateOrderTotal(order) {
    let services = await findAllServices()
    let total = 0
        for (let item of order.items) {
            let serviceId = item.serviceId
            let quantity = item.quantity

            for (let service of services) {
                if (service.serviceId === serviceId) {
                    total = total + service.price * quantity
                    break

                }
            }

        }
        return total

    }

    export async function BusinessViewCustomerOrders(customerId) {
    let custOrders = await findOrdersByCustomer(customerId)
    return custOrders
}
    