const Cart = require('../models/cartModel');
const Product = require('../models/productModel');
const { ObjectId } = require('mongodb');

exports.view = async (req, res) =>
{
    try
    {
        const userId = req.session.user.id;
        const carts = await Cart.getCartWithProducts(userId);
        
        let cart = carts[0] || { userId: new ObjectId(userId), items: [], populatedItems: [] };

      
        let total = 0;
        const cartItems = [];

        if (cart.items && cart.items.length > 0)
        {
            for (let i = 0; i < cart.items.length; i++)
            {
                const item = cart.items[i];
                const product = await Product.getProductById(item.productId);
                if (product)
                    {
                    const itemTotal = product.price * item.quantity;
                    total += itemTotal;
                    cartItems.push({
                        ...item,
                        product,
                        itemTotal
                    });
                }
            }
        }

        res.render('pages/client/cart', { cartItems, total });
    }
    catch (error)
    {
        console.error('Error viewing cart:', error);
        res.status(500).send('Error viewing cart');
    }
};

exports.add = async (req, res) =>
{
    try
    {
        const userId = req.session.user.id;
        const { productId, quantity } = req.body;

        
        const product = await Product.getProductById(productId);
        if (!product) return res.status(404).send('Product not found');

       
        if (product.stock < parseInt(quantity)) return res.status(400).send('Not enough stock');

        await Cart.addToCart(userId, productId, parseInt(quantity));
        res.redirect('/client/cart');
    }
    catch (error)
    {
        console.error('Error adding to cart:', error);
        res.status(500).send('Error adding to cart');
    }
};

exports.remove = async (req, res) =>
{
    try
    {
        const userId = req.session.user.id;
        const { productId } = req.params;

        await Cart.removeFromCart(userId, productId);
        res.redirect('/client/cart');
    }
    catch (error)
    {
        console.error('Error removing from cart:', error);
        res.status(500).send('Error removing from cart');
    }
};

exports.updateQuantity = async (req, res) =>
{
    try
    {
        const userId = req.session.user.id;
        const { productId } = req.params;
        const { quantity } = req.body;

        const product = await Product.getProductById(productId);
        if (!product) return res.status(404).json({ error: 'Product not found' });

        if (product.stock < quantity) return res.status(400).json({ error: 'Not enough stock' });

        await Cart.updateCartItemQuantity(userId, productId, parseInt(quantity));
        res.json({ success: true });
    }
    catch (error)
    {
        console.error('Error updating quantity:', error);
        res.status(500).json({ error: 'Error updating quantity' });
    }
};