import { readFile } from 'fs/promises';
import { writeFile } from 'fs/promises';

import promptSync from 'prompt-sync';

const prompt = promptSync();
let choice
while (choice != '5') {
    console.log("1. Show laundry services")
    console.log("2. View customer orders")
    console.log("3. Update order status")
    console.log("4. Create new order")
    console.log("5. Exit")

    choice = prompt("What is your choice> ")


    if (choice === '1') {
        let data = await readFile('json_data/services.json', 'utf-8')
        let services = JSON.parse(data)
        console.log("Service ID  Service                   Unit      Price")
        console.log("----------  ------------------------  --------  --------")

        for (let i = 0; i < services.length; i++) {
            console.log(services[i].serviceId.padEnd(11) + services[i].name.padEnd(26) + services[i].unit.padEnd(9) + services[i].price.toFixed(2))
        }

    }

    else if (choice === '2') {
        let custId = prompt("Enter customer ID: ")

        let customerData = await readFile('json_data/customers.json', 'utf-8')
        let customers = JSON.parse(customerData)

        let customerFound = false
        let customerName = ''

        while (!customerFound) {
            for (let customer of customers) {
                if (customer.customerId === custId) {
                    customerFound = true
                    customerName = customer.name
                    break
                }
            }

            if (!customerFound) {
                console.log("Customer does not exist!")
                custId = prompt("Enter customer ID: ")
            }
        }

        let data = await readFile('json_data/orders.json', 'utf-8')
        let orders = JSON.parse(data)

        console.log("Orders for " + customerName)
        console.log("Order ID    Order Date                Status    Total")
        console.log("----------  ------------------------  --------  --------")

        let orderFound = false

        for (let i = 0; i < orders.length; i++) {
            if (orders[i].customerId === custId) {
                orderFound = true

                console.log(
                    orders[i].orderId.padEnd(11) +
                    orders[i].orderDate.padEnd(26) +
                    orders[i].status.padEnd(12) +
                    (await calculateTotal(orders[i])).toFixed(2).padEnd(8)
                )
            }
        }

        if (!orderFound) {
            console.log("This customer has no orders!")
        }
    }


    else if (choice === '3') {
        let oId = prompt("Enter order ID to update: ")
        let data = await readFile('json_data/orders.json', 'utf-8')
        let orders = JSON.parse(data)
        let orderFound = false

        while (!orderFound) {
            for (let order of orders) {
                if (oId === order.orderId) {
                    orderFound = true

                    console.log("Status: " + order.status)

                    let newStatus = prompt("Enter the new status: ")
                    const validStatuses = ['Received', 'Washing', 'Ready', 'Delivered']

                    while (!validStatuses.includes(newStatus)) {
                        console.log("Invalid status! Please enter a valid status with a capital first letter.")
                        newStatus = prompt("Enter the new status: ")
                    }

                    let currentIndex = validStatuses.indexOf(order.status)
                    let newIndex = validStatuses.indexOf(newStatus)

                    while (newIndex < currentIndex) {
                        console.log("Order status cannot move backwards!")
                        newStatus = prompt("Enter the new status: ")

                        while (!validStatuses.includes(newStatus)) {
                            console.log("Invalid status! Please enter a valid status with a capital first letter.")
                            newStatus = prompt("Enter the new status: ")
                        }

                        newIndex = validStatuses.indexOf(newStatus)
                    }

                    order.status = newStatus
                    console.log("Order status updated")

                    await writeFile(
                        'json_data/orders.json',
                        JSON.stringify(orders, null, 2)
                    )
                }
            }

            if (!orderFound) {
                console.log("Order does not exist!")
                oId = prompt("Enter order ID to update: ")
            }
        }
    }
    else if (choice === '4') {
        let custId = prompt('Enter customer ID:')
        let customersData = await readFile('json_data/customers.json', 'utf-8')
        let customers = JSON.parse(customersData)
        let serviceData = await readFile('json_data/services.json', 'utf-8')
        let services = JSON.parse(serviceData)
        let ordersData = await readFile('json_data/orders.json', 'utf-8')
        let orders = JSON.parse(ordersData)

        let customerExists = false

        while (!customerExists) {
            for (let customer of customers) {
                if (customer.customerId === custId) {
                    customerExists = true
                    break
                }
            }

            if (!customerExists) {
                console.log('Customer does not exist!')
                custId = prompt('Enter customer ID:')
            }
        }

        if (customerExists) {
            let maxOrderId = 0

            for (let order of orders) {
                let number = parseInt(order.orderId.substring(1))

                if (number > maxOrderId) {
                    maxOrderId = number
                }
            }

            let newOrderId = 'O' + String(maxOrderId + 1).padStart(3, '0')
            let orderDate = new Date().toISOString().split('T')[0]

            let newOrder = {
                orderId: newOrderId,
                customerId: custId,
                orderDate: orderDate,
                status: 'Received',
                items: []
            };

            let servId = prompt('Enter service ID (blank to finish):')

            while (newOrder.items.length === 0) {
                if (servId === '') {
                    console.log('Order must contain at least one item!')
                    servId = prompt('Enter service ID (blank to finish):')
                    continue
                }

                let serviceExists = false

                for (let service of services) {
                    if (service.serviceId === servId) {
                        serviceExists = true

                        let q = Number(prompt('Enter quantity:'))

                        while (q <= 0 || Number.isNaN(q)) {
                            console.log('Invalid quantity!')
                            q = Number(prompt('Enter quantity:'))
                        }

                        newOrder.items.push({
                            serviceId: servId,
                            quantity: q
                        })

                        break
                    }
                }

                if (!serviceExists) {
                    console.log('Service does not exist!')
                }

                servId = prompt('Enter service ID (blank to finish):')
            }

            while (servId !== '') {
                let serviceExists = false

                for (let service of services) {
                    if (service.serviceId === servId) {
                        serviceExists = true

                        let q = Number(prompt('Enter quantity:'))

                        while (q <= 0 || Number.isNaN(q)) {
                            console.log('Invalid quantity!')
                            q = Number(prompt('Enter quantity:'))
                        }

                        newOrder.items.push({
                            serviceId: servId,
                            quantity: q
                        })

                        break
                    }
                }

                if (!serviceExists) {
                    console.log('Service does not exist!')
                }

                servId = prompt('Enter service ID (blank to finish):')
            }

            orders.push(newOrder)

            await writeFile('json_data/orders.json', JSON.stringify(orders, null, 2), 'utf-8')
            console.log('Order' + " " + newOrder.orderId + " " + 'created')
            console.log('total price:' + " " + await calculateTotal(newOrder) + " " + "QAR")


        } else {
            console.log('Customer does not exist!')
        }
    }
    else if (choice === '5') {
        console.log('goodbye!!')

    }

    else {
        console.log('Invalid choice!!')
    }
}

/**
 * Calculates the total price of an order.
 *
 * @param {Object} order - The order to calculate.
 * @param {Array<Object>} order.items - The services included in the order.
 * @returns {Promise<number>} The total price of the order in QAR.
 */

async function calculateTotal(order) {
    let total = 0
    let serviceData = await readFile("json_data/services.json", "utf8")
    let services = JSON.parse(serviceData)
    for (let item of order.items) {
        let serviceId = item.serviceId
        let quantity = item.quantity

        for (let service of services) {
            if (service.serviceId === serviceId) {
                total = total + service.price * quantity;
                break
            }

        }

    }
    return total
}