import * as fs from "fs/promises"



async function readJsonFile(filePath) {
    const fileData = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(fileData)
}


export async function findCustomer(customerId) {
    let customers = await readJsonFile("json_data/customers.json")
    for (let customer of customers) {
        if (customer.customerId === customerId) {
            return customer
        }
    }
    return null
}


export async function findService(serviceId) {
    let services = await readJsonFile("json_data/services.json")
    for (let service of services) {
        if (service.serviceId === serviceId) {
            return service
        }
    }
    return null
}
export async function findAllServices() {
    let services = await readJsonFile("json_data/services.json")
    return services
}

export async function findAllOrders() {
    let orders = await readJsonFile("json_data/orders.json")
    return orders
}


export async function findOrder(orderId) {
    let orders = await readJsonFile("json_data/orders.json")
    for (let order of orders) {
        if (order.orderId === orderId) {
            return order
        }
    }
    return null

}



export async function findOrdersByCustomer(customerId) {
    let orders = await readJsonFile("json_data/orders.json")
    let customerOrders = []

    for (let order of orders) {
        if (order.customerId === customerId) {
            customerOrders.push(order)
        }
    }
    return customerOrders
}


export async function persistenceCreateOrder(order) {
    let orders = await readJsonFile("json_data/orders.json")

    orders.push(order)
    await fs.writeFile('json_data/orders.json', JSON.stringify(orders, null, 2), 'utf-8')

}


export async function persistenceUpdateOrder(order) {
    let orders = await readJsonFile("json_data/orders.json")

    for (let i = 0; i < orders.length; i++) {
        if (orders[i].orderId === order.orderId) {
            orders[i] = order

            await fs.writeFile(
                "json_data/orders.json",
                JSON.stringify(orders, null, 2),
                "utf-8"
            )

            return order
        }
    }

    return null
}


export async function getMaxOrderId() {
    let orders = await readJsonFile("json_data/orders.json")
    let maxOrder = 0

    for (let i = 0; i < orders.length; i++) {
        let orderNumber = Number(orders[i].orderId.slice(1))

        if (orderNumber > maxOrder) {
            maxOrder = orderNumber
        }
    }

    return maxOrder
}