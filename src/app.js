require('dotenv').config();
const express = require('express');
const session = require('express-session');
const layouts = require('express-ejs-layouts');
const path = require('path');
const { connectDB } = require('./data/db');


const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(layouts);
app.set('layout', 'layouts/main');

app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false, // set to true if using https
        maxAge: 1000 * 60 * 60 * 24 // 24 hours
    }
}));

app.use((req, res, next) => {
    res.locals.session = req.session;
    next();
});

app.get('/', (req, res) => {
    if (req.session && req.session.user) {
        if (req.session.user.role === 'seller') {
            res.redirect('/seller/products');
        } else {
            res.redirect('/client/products');
        }
    } else {
        res.redirect('/auth/login');
    }
});

app.use('/auth', require('./routes/authRoutes'));
app.use('/client', require('./routes/clientRoutes'));
app.use('/seller', require('./routes/sellerRoutes'));

connectDB().then(() => {
app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
});
}).catch(err => {
    console.error('Failed to connect to the database', err);
    process.exit(1);
});