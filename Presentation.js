import "dotenv/config"
import * as business from "./Business.js"
import express from "express"
import {engine} from "express-handlebars"
import cookieParser from "cookie-parser"
import * as session from "./Session.js"
import { generateInvoice } from "./Invoice.js"
import { sendReadyEmail } from "./Email.js"
import fileUpload from "express-fileupload"
import crypto from "crypto"
import fs from "fs"

const app = express()
const port = 8000

app.engine('handlebars', engine())
app.set('view engine', 'handlebars')
app.set('views', './views')

app.use(express.urlencoded({ extended: true }))
app.use(fileUpload({
    limits: { fileSize: 2 * 1024 * 1024 },
    abortOnLimit: true
}));
app.use(cookieParser())
app.use(express.static('public', { index: false }))

app.use(async (req, res, next) => {
    if (req.path === "/login") {
        return next()
    }

    const sessionId = req.cookies.session
    const sessionData = sessionId ? await session.getSessionData(sessionId) : null

    if (!sessionData) {
        res.clearCookie("session")
        return res.redirect("/login")
    }

    const newExpiry = await session.refreshSession(sessionId)

    if (!newExpiry) {
        res.clearCookie("session")
        return res.redirect("/login")
    }

    res.cookie("session", sessionId, {
        httpOnly: true,
        expires: newExpiry,
        sameSite: "lax"
    })

    res.locals.role = sessionData.role
    res.locals.email = sessionData.email
    res.locals.isCustomer = sessionData.role === "customer"
    res.locals.isStaff = sessionData.role === "staff"
    res.locals.layout = sessionData.role === "staff" ? "staffMain" : "main"

    next()
})

function requireStaff(req, res, next) {
    if (!res.locals.isStaff) {
        return res.status(403).send("Access denied")
    }
    next()
}

function requireCustomer(req, res, next) {
    if (!res.locals.isCustomer) {
        return res.status(403).send("Access denied")
    }
    next()
}

app.get("/", async (req, res) => {
    const sessionId = req.cookies.session
    const sessionData = sessionId ? await session.getSessionData(sessionId) : null

    if (!sessionData) {
        return res.redirect("/login")
    }

    if (sessionData.role === "customer") {
        return res.redirect("/dashboard")
    }

    return res.render("landing")
})


app.get('/customer', requireStaff, (req, res) => {
    res.render('customer')
})

app.get('/find-results', requireStaff, async (req, res) => {
    const phone = req.query.phone

    const customer = await business.businessFindCustomerByPhone(phone)

    if (!customer) {
        return res.render('find-results', {
            message: 'Customer not found.'
        })
    }

    const orders = await business.BusinessCustomerOrdersWithTotal(customer._id)

    res.render('find-results', {
        customer: customer,
        orders: orders
    })
})


app.get('/services', async (req, res) => {
    const services = await business.BusinessShowServices()

    res.render('services', {
        services: services
    })
})


app.get('/dashboard', requireCustomer, async (req, res) => {
    const orders = await business.BusinessGetCustomerDashboardOrders(res.locals.email);
    const customer = await business.BusinessFindCustomerByEmail(res.locals.email);

    res.render('dashboard', {
        orders: orders,
        pickupImage: customer ? customer.pickupImage : null
    });
});


app.get('/pickup-image', requireCustomer, async (req, res) => {
    const customer = await business.BusinessFindCustomerByEmail(res.locals.email);

    if (!customer || !customer.pickupImage) {
        return res.sendStatus(404);
    }

    res.sendFile(customer.pickupImage, { root: './photos' });
});


app.post('/upload-pickup-image', requireCustomer, async (req, res) => {
    if (!req.files || !req.files.photo) {
        return res.send("Please select a JPG image.")
    }

    const imageFile = req.files.photo

    if (imageFile.mimetype !== "image/jpeg") {
        return res.send("Only JPG images are allowed.")
    }

    if (imageFile.size > 2 * 1024 * 1024) {
        return res.send("Image must be smaller than 2 MB.")
    }

    const customer = await business.BusinessFindCustomerByEmail(res.locals.email)

    if (!customer) {
        return res.send("Customer not found.")
    }

    const filename = "customer_" + customer._id + ".jpg"
    const filePath = "./photos/" + filename

    if (customer.pickupImage) {
        const oldFilePath = "./photos/" + customer.pickupImage

        if (fs.existsSync(oldFilePath)) {
            fs.unlinkSync(oldFilePath)
        }
    }

    await imageFile.mv(filePath)

    await business.BusinessUpdateCustomerImage(customer._id, filename)

    res.redirect("/dashboard")
})

app.get('/staff-pickup-image/:id', requireStaff, async (req, res) => {
    const customer = await business.BusinessFindCustomer(req.params.id)

    if (!customer || !customer.pickupImage) {
        return res.sendStatus(404)
    }

    res.sendFile(customer.pickupImage, { root: './photos' })
})

app.get('/orders', requireStaff, async (req, res) => {
    const orders = await business.BusinessViewAllOrders()

    res.render('orders', {
        orders: orders
    })
})


app.get('/orders/:id/update', requireStaff, async (req, res) => {
    const orderId = req.params.id
    const order = await business.BusinessViewOrder(orderId)

    if (order === "ORDER_NOT_FOUND") {
        return res.send("Order not found")
    }

    res.render('update_status', {
        order: order,
        statuses: ['Received', 'Washing', 'Ready', 'Delivered']
    })
})

app.post('/orders/:id/update', requireStaff, async (req, res) => {
    const orderId = req.params.id;
    const newStatus = req.body.status;

    const previousOrder = await business.BusinessViewOrder(orderId);

    if (previousOrder === "ORDER_NOT_FOUND") {
        return res.send("Order not found");
    }

    const result = await business.businessUpdateOrderStatus(orderId, newStatus);

    if (result === "INVALID_STATUS" || result === "INVALID_STATUS_CHANGE") {
        return res.send("Invalid State");
    }

    if (result === "ORDER_NOT_FOUND") {
        return res.send("Order not found");
    }

    if (previousOrder.status === "Washing" && newStatus === "Ready") {
        await generateInvoice(result);

        const customer = await business.BusinessFindCustomer(result.customer_id);

        if (customer && customer.email) {
            await sendReadyEmail(result, customer);
        }
    }

    res.redirect('/orders');
});


/**
 * Displays the login page
 */
app.get("/login", (req, res) => {
    res.render("login", { layout: "loginMain" })
})

/**
 * Authenticates the user and starts a session
 */
app.post("/login", async (req, res) => {
    const email = req.body.email
    const password = req.body.password

    if (!email || !password) {
        return res.render("login", {
            layout: "loginMain",
            error: "Email and password are required."
        })
    }

    const result = await business.BusinessLogin(email, password)

    if (!result) {
        return res.render("login", {
            layout: "loginMain",
            error: "Invalid email or password."
        })
    }

    res.cookie("session", result.sessionId, {
        httpOnly: true,
        expires: result.expiry,
        sameSite: "lax"
    })

    const loggedInSession = await session.getSessionData(result.sessionId)

    if (loggedInSession && loggedInSession.role === "customer") {
        return res.redirect("/dashboard")
    }

    res.redirect("/orders")
})


app.get("/temporary", async (req, res) => {
    const sessionId = req.cookies.session
    const sessionData = sessionId ? await session.getSessionData(sessionId) : null

    if (!sessionData) {
        res.clearCookie("session")
        return res.redirect("/login")
    }

    res.render("temporary", {
        role: sessionData.role,
        email: sessionData.email
    })
})

app.get("/logout", async (req, res) => {
    const sessionId = req.cookies.session

    if (sessionId) {
        await session.endLoginSession(sessionId)
    }

    res.clearCookie("session")
    res.redirect("/login")
})



app.listen(port)