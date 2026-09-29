import PromptSync from "prompt-sync"
import {
    BusinessShowServices,
    BusinessViewCustomerOrders,
    businessUpdateOrderStatus,
    businessCreateNewOrder,
    calculateOrderTotal,
} from "./Business.js"

let prompt = PromptSync()

async function showMenu() {
    console.log("1. Show laundry services")
    console.log("2. View customer orders")
    console.log("3. Update order status")
    console.log("4. Create new order")
    console.log("5. Exit")

    let ch = prompt("Enter your choice: ")
    return ch
}

async function showServices() {
    return BusinessShowServices()
}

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
            total.toFixed(2).padEnd(8)
        )
    }
}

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

let choice

while (choice !== "5") {
    choice = await showMenu()

    if (choice === "1") {
        await showServices()

    } else if (choice === "2") {
        await viewCustomerOrders()

    } else if (choice === "3") {
        await updateOrderStatus()

    } else if (choice === "4") {
        await createNewOrder()

    } else if (choice === "5") {
        console.log("Goodbye!")

    } else {
        console.log("Invalid choice!")
    }
}

console.log("Goodbye!")