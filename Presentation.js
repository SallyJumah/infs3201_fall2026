import "dotenv/config"
import PromptSync from "prompt-sync"
import {
    BusinessShowServices,
    BusinessViewCustomerOrders,
    businessUpdateOrderStatus,
    businessCreateNewOrder,
    calculateOrderTotal,
    getOrderServiceDetails,
    BusinessViewOrder,
    BusinessFindCustomer
} from "./Business.js"

let prompt = PromptSync()

/**
 * Displays the main menu and gets the user's choice.
 * @returns {Promise<string>} The user's menu choice.
 */
async function showMenu() {
    console.log("1. Show laundry services")
    console.log("2. View customer orders")
    console.log("3. Update order status")
    console.log("4. Create new order")
    console.log("5. View invoice ")
    console.log("6. Exit")

    let ch = prompt("Enter your choice: ")
    return ch
}

/**
 * Displays all available laundry services.
 * @returns {Promise<Array>} The available laundry services.
 */
async function showServices() {
    let services = await BusinessShowServices()

    console.log("\nLaundry Services:")
    console.log("Service ID Service                    Unit    Price")
    console.log("---------- ------------------------- ------- -------")

    for (let service of services) {
        console.log(
            service.serviceId.padEnd(11) +
            service.name.padEnd(26) +
            service.unit.padEnd(8) +
            service.price.toFixed(2).padStart(7)
        )
    }
}

/**
 * Displays the orders for a customer.
 * @returns {Promise<void>} No return value.
 */
async function viewCustomerOrders() {
    let customerId = prompt("Enter customer ID: ")

    let orders = await BusinessViewCustomerOrders(customerId)

    while (orders === null) {
        console.log("Customer does not exist!")
        customerId = prompt("Enter customer ID: ")
        orders = await BusinessViewCustomerOrders(customerId)
    }

    if (orders.length === 0) {
        console.log("This customer has no orders!")
        return
    }

    console.log("Orders for " + customerId)
    console.log("Order ID    Order Date                Status    Total")
    console.log("----------  ------------------------  --------  --------")

    for (let i = 0; i < orders.length; i++) {
        let total = await calculateOrderTotal(orders[i])

        console.log(
            orders[i].orderId.padEnd(11) +
            orders[i].orderDate.padEnd(26) +
            orders[i].status.padEnd(12) +
            total.finalTotal.toFixed(2).padEnd(8)
        )
    }
}

/**
 * Updates the status of an order.
 * @returns {Promise<void>} No return value.
 */
async function updateOrderStatus() {
    let orderId = prompt("Enter order ID to update: ")

    let order = await businessUpdateOrderStatus(orderId)

    while (order === "ORDER_NOT_FOUND") {
        console.log("Order does not exist!")
        orderId = prompt("Enter order ID to update: ")
        order = await businessUpdateOrderStatus(orderId)
    }

    let newStatus = prompt("Enter the new status: ")
    let result = await businessUpdateOrderStatus(orderId, newStatus)

    while (
        result === "INVALID_STATUS" ||
        result === "INVALID_STATUS_CHANGE"
    ) {
        if (result === "INVALID_STATUS") {
            console.log("Invalid status!")
        } else {
            console.log("Status cannot be moved backwards or stay the same!")
        }

        newStatus = prompt("Enter the new status: ")
        result = await businessUpdateOrderStatus(orderId, newStatus)
    }

    console.log("Order status updated")
}

/**
 * Creates a new laundry order.
 * @returns {Promise<void>} No return value.
 */
async function createNewOrder() {
    let customerId = prompt("Enter customer ID: ")
    let result = await businessCreateNewOrder(customerId, [])

    while (result === "CUSTOMER_NOT_FOUND") {
        console.log("Customer does not exist!")
        customerId = prompt("Enter customer ID: ")
        result = await businessCreateNewOrder(customerId, [])
    }

    let serviceId = prompt("Enter service ID: ")

    let items = []
    items.push({
        serviceId: serviceId,
        quantity: 1
    })

    result = await businessCreateNewOrder(customerId, items)

    while (result === "SERVICE_NOT_FOUND") {
        console.log("Service does not exist!")
        serviceId = prompt("Enter service ID: ")

        items = []
        items.push({
            serviceId: serviceId,
            quantity: 1
        })

        result = await businessCreateNewOrder(customerId, items)
    }

    let quantity = Number(prompt("Enter quantity: "))

    items = []
    items.push({
        serviceId: serviceId,
        quantity: quantity
    })

    result = await businessCreateNewOrder(customerId, items)

    while (result === "INVALID_QUANTITY") {
        console.log("Invalid quantity!")
        quantity = Number(prompt("Enter quantity: "))

        items = []
        items.push({
            serviceId: serviceId,
            quantity: quantity
        })

        result = await businessCreateNewOrder(customerId, items)
    }

    console.log("Order " + result.orderId + " created")
}

/**
 * Displays the invoice details for an order.
 * @returns {Promise<void>} No return value.
 */
async function viewInvoice() {
    let orderId = prompt("Enter order ID: ")

    let order = await BusinessViewOrder(orderId)

    if (order === "ORDER_NOT_FOUND") {
        console.log("Order not found.")
        return
    }

    let customer = await BusinessFindCustomer(order.customerId)

    if (customer === null) {
        console.log("Customer not found.")
        return
    }

    let pricing = await calculateOrderTotal(order)
    let serviceDetails = await getOrderServiceDetails(order)

    console.log("\nInvoice")
    console.log("Order ID: " + order.orderId)
    console.log("Order Date: " + order.orderDate)
    console.log("Status: " + order.status)
    console.log("Customer: " + customer.name)

    console.log("\nService")
    console.log("Service ID    Quantity    Unit Price    Line Total")

    for (let service of serviceDetails) {
        console.log(
            service.serviceId.padEnd(14) +
            String(service.quantity).padEnd(12) +
            service.unitPrice.toFixed(2).padEnd(14) +
            service.lineTotal.toFixed(2)
        )
    }

    console.log("\nSubtotal: " + pricing.subtotal.toFixed(2))
    console.log(
        "Minimum order adjustment: " +
        pricing.minimumOrderAdjustment.toFixed(2)
    )
    console.log("Delivery charge: " + pricing.deliveryCharge.toFixed(2))
    console.log("Final total: " + pricing.finalTotal.toFixed(2))
}


let choice

while (choice !== "6") {
    choice = await showMenu()

    if (choice === "1") {
        await showServices()

    } else if (choice === "2") {
        await viewCustomerOrders()

    } else if (choice === "3") {
        await updateOrderStatus()

    } else if (choice === "4") {
        await createNewOrder()

    } else if (choice === '5') {
        await viewInvoice()
    } else if(choice === '6'){
        console.log("Goodbye!")
    }
    else {
        console.log("Invalid choice!")
    }
    
}