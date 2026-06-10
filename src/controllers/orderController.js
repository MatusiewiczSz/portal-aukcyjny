const Order = require('../models/orderModel');
const Cart = require('../models/cartModel');
const Product = require('../models/productModel');
const User = require('../models/userModel');
const { ObjectId } = require('mongodb');
const { encrypt, decrypt } = require('../crypto/encrypt');

exports.checkout = async (req, res) =>
{
    try
    {
        const userId = req.session.user.id;
        const carts = await Cart.getCartWithProducts(userId);

        if (!carts || carts.length === 0 || !carts[0].items || carts[0].items.length === 0)
        {
            return res.status(400).send('Cart is empty');
        }

        const cart = carts[0];
        const user = await User.findUserById(userId);

      
        const itemsBySeller = {};
        let total = 0;

        for (const item of cart.items)
        {
            const product = await Product.getProductById(item.productId);
            if (!product) continue;

            const sellerId = product.sellerId.toString();
            if (!itemsBySeller[sellerId])
            {
                itemsBySeller[sellerId] = [];
            }

            itemsBySeller[sellerId].push({
                productId: item.productId,
                sellerId: product.sellerId,
                name: product.name,
                price: product.price,
                quantity: item.quantity,
                subtotal: product.price * item.quantity
            });

            total += product.price * item.quantity;
        }

        res.render('pages/client/checkout',
        {
            itemsBySeller,
            total,
            user,
            address: user.address ? decrypt(user.address) : '',
            city: user.city ? decrypt(user.city) : '',
            zipCode: user.zipCode ? decrypt(user.zipCode) : '',
            phone: user.phone ? decrypt(user.phone) : ''
        });
    }
    catch (error)
    {
        console.error('Error in checkout:', error);
        res.status(500).send('Error in checkout');
    }
};

exports.placeOrder = async (req, res) =>
{
    try
    {
        const userId = req.session.user.id;
        const carts = await Cart.getCartWithProducts(userId);

        if (!carts || carts.length === 0 || !carts[0].items || carts[0].items.length === 0)
        {
            return res.status(400).send('Cart is empty');
        }

        const cart = carts[0];
        const { address, city, zipCode, phone } = req.body;

 
        const items = [];
        let total = 0;

        for (const cartItem of cart.items)
        {
            const product = await Product.getProductById(cartItem.productId);
            if (!product) continue;

            items.push({
                productId: cartItem.productId,
                sellerId: product.sellerId,
                name: product.name,
                price: product.price,
                quantity: cartItem.quantity,
                subtotal: product.price * cartItem.quantity
            });

            total += product.price * cartItem.quantity;

            const newStock = product.stock - cartItem.quantity;
            await Product.updateProduct(product._id, { stock: newStock });
        }

        const order =
        {
            buyerId: new ObjectId(userId),
            items,
            total,
            status: 'pending',
            shippingAddress: encrypt(address),
            shippingCity: encrypt(city),
            shippingZipCode: encrypt(zipCode),
            shippingPhone: encrypt(phone),
            createdAt: new Date()
        };

        const result = await Order.createOrder(order);

        await Cart.clearCart(userId);

        res.redirect(`/client/orders/${result.insertedId}`);
    }
    catch (error)
    {
        console.error('Error placing order:', error);
        res.status(500).send('Error placing order');
    }
};

exports.myOrders = async (req, res) =>
{
    try
    {
        const userId = req.session.user.id;
        const orders = await Order.getOrdersByBuyerId(userId);

        res.render('pages/client/my-orders', { orders });
    }
    catch (error)
    {
        console.error('Error fetching orders:', error);
        res.status(500).send('Error fetching orders');
    }
};

exports.orderDetail = async (req, res) =>
{
    try
    {
        const orderId = req.params.id;
        const order = await Order.getOrderById(orderId);

        if (!order)
        {
            return res.status(404).send('Order not found');
        }

        
        if (order.buyerId.toString() !== req.session.user.id)
        {
            return res.status(403).send('Unauthorized');
        }

        res.render('pages/client/order-detail',
        {
            order,
            address: order.shippingAddress ? decrypt(order.shippingAddress) : '',
            city: order.shippingCity ? decrypt(order.shippingCity) : '',
            zipCode: order.shippingZipCode ? decrypt(order.shippingZipCode) : '',
            phone: order.shippingPhone ? decrypt(order.shippingPhone) : ''
        });
    }
    catch (error)
    {
        console.error('Error fetching order:', error);
        res.status(500).send('Error fetching order');
    }
};

exports.sellerOrders = async (req, res) =>
{
    try
    {
        const sellerId = req.session.user.id;
        const orders = await Order.getOrdersBySellerId(sellerId);

        res.render('pages/seller/orders', { orders });
    }
    catch (error)
    {
        console.error('Error fetching orders:', error);
        res.status(500).send('Error fetching orders');
    }
};

exports.updateOrderStatus = async (req, res) =>
{
    try
    {
        const { orderId } = req.params;
        const { status } = req.body;
        const sellerId = req.session.user.id;

        const order = await Order.getOrderById(orderId);
        if (!order) return res.status(404).json({ error: 'Order not found' });

        
        const hasItem = order.items.some(item => item.sellerId.toString() === sellerId);
        if (!hasItem) return res.status(403).json({ error: 'Unauthorized' });

        await Order.updateOrderStatus(orderId, status);
        res.json({ success: true });
    }
    catch (error)
    {
        console.error('Error updating order status:', error);
        res.status(500).json({ error: 'Error updating order status' });
    }
};

module.exports = exports;