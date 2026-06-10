const Product = require('../models/productModel');
const { ObjectId } = require('mongodb');

exports.list = async (req, res) => {
    try {
        const sellerId = req.session.user.id;
        const products = await Product.getProductsBySellerID(sellerId);

        res.render('pages/seller/products-list', { products });
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).send('Error fetching products');
    }
};

exports.newForm = (req, res) => {
    res.render('pages/seller/product-new');
};

exports.create = async (req, res) => {
    try {
        const { name, description, price, category, stock } = req.body;

        const product = {
            name,
            description,
            price: parseFloat(price),
            category,
            stock: parseInt(stock),
            sellerId: new ObjectId(req.session.user.id),
            createdAt: new Date(),
            updatedAt: new Date(),
            active: true
        };

        await Product.createProduct(product);
        res.redirect('/seller/products');
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).send('Error creating product');
    }
};

exports.editForm = async (req, res) => {
    try {
        const product = await Product.getProductById(req.params.id);
        if (!product) return res.status(404).send('Product not found');

      
        if (product.sellerId.toString() !== req.session.user.id) return res.status(403).send('Unauthorized');

        res.render('pages/seller/product-edit', { product });
    }
    catch (error)
    {
        console.error('Error fetching product:', error);
        res.status(500).send('Error fetching product');
    }
};

exports.update = async (req, res) =>
{
    try
    {
        const productId = req.params.id;
        const product = await Product.getProductById(productId);

        
        if (product.sellerId.toString() !== req.session.user.id) return res.status(403).send('Unauthorized');

        const { name, description, price, category, stock, active } = req.body;

        const updates =
        {
            name,
            description,
            price: parseFloat(price),
            category,
            stock: parseInt(stock),
            active: active === 'on' || active === true,
            updatedAt: new Date()
        };

        await Product.updateProduct(productId, updates);
        res.redirect('/seller/products');
    }
    catch (error)
    {
        console.error('Error updating product:', error);
        res.status(500).send('Error updating product');
    }
};

exports.delete = async (req, res) =>
{
    try
    {
        const productId = req.params.id;
        const product = await Product.getProductById(productId);

       
        if (product.sellerId.toString() !== req.session.user.id) return res.status(403).send('Unauthorized');

        await Product.deleteProduct(productId);
        res.redirect('/seller/products');
    }
    catch (error)
    {
        console.error('Error deleting product:', error);
        res.status(500).send('Error deleting product');
    }
};