import "dotenv/config"
import * as business from "./Business.js"
import express from "express"
import {engine} from "express-handlebars"


const app = express();
const port = 8000;

app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', './views');

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));


app.get("/", (req, res)=>{
    res.render('landing')

})



app.get('/customer', (req, res) => {
    res.render('customer');
});

app.get('/find-results', async (req, res) => {
    const phone = req.query.phone;

    const customer = await business.businessFindCustomerByPhone(phone)

    if (!customer) {
        return res.render('find-results', {
            message: 'Customer not found.'
        });
    }

    const orders = await business.BusinessCustomerOrdersWithTotal(customer.customerId);

    res.render('find-results', {
        customer: customer,
        orders: orders
    });
});


app.get('/services', async (req, res) => {
    const services = await business.BusinessShowServices();

    res.render('services', {
        services: services
    });
});


app.get('/orders', async (req, res) => {
    const orders = await business.BusinessViewAllOrders();

    res.render('orders', {
        orders: orders
    });
});


app.get('/orders/:id/update', async (req, res) => {
    const orderId = req.params.id;
    const order = await business.BusinessViewOrder(orderId);

    if (order === "ORDER_NOT_FOUND") {
        return res.send("Order not found");
    }

    res.render('update_status', {
        order: order,
        statuses: ['Received', 'Washing', 'Ready', 'Delivered']
    });
});

app.post('/orders/:id/update', async (req, res) => {
    const orderId = req.params.id;
    const newStatus = req.body.status;

    const result = await business.businessUpdateOrderStatus(orderId, newStatus);

    if (result === "INVALID_STATUS" || result === "INVALID_STATUS_CHANGE") {
        return res.send("Invalid State");
    }

    if (result === "ORDER_NOT_FOUND") {
        return res.send("Order not found");
    }

    res.redirect('/orders');
});


app.listen(port)