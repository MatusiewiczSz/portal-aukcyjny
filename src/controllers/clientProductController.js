const Product = require('../models/productModel');

exports.list = async (req, res) =>
{
    try
    {
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const skip = (page - 1) * limit;

 
        let filter = {};
        let sort = { createdAt: -1 };

        
        if (req.query.search)
        {
            const searchRegex = { $regex: req.query.search, $options: 'i' };
            filter.$or = [
                { name: searchRegex },
                { description: searchRegex }
            ];
        }

        if (req.query.category)
        {
            filter.category = req.query.category;
        }

       
        if (req.query.minPrice)
        {
            filter.price = { $gte: parseFloat(req.query.minPrice) };
        }
        if (req.query.maxPrice)
        {
            if (!filter.price) filter.price = {};
            filter.price.$lte = parseFloat(req.query.maxPrice);
        }


        if (req.query.sort)
        {
            switch (req.query.sort) {
                case 'price-asc':
                    sort = { price: 1 };
                    break;
                case 'price-desc':
                    sort = { price: -1 };
                    break;
                case 'newest':
                    sort = { createdAt: -1 };
                    break;
                case 'oldest':
                    sort = { createdAt: 1 };
                    break;
            }
        }

        const products = await Product.getAllProducts(filter, sort, skip, limit);
        const total = await Product.countProducts(filter);
        const totalPages = Math.ceil(total / limit);

        res.render('pages/client/products-list',
        {
            products,
            currentPage: page,
            totalPages,
            total,
            filters: req.query
        });
    }
    catch (error)
    {
        console.error('Error fetching products:', error);
        res.status(500).send('Error fetching products');
    }
};

exports.detail = async (req, res) =>
{
    try
    {
        const product = await Product.getProductById(req.params.id);
        if (!product) return res.status(404).send('Product not found');


        const Review = require('../models/reviewModel');
        const reviews = await Review.getProductReviews(product._id);
        const averageRating = await Review.getAverageRating(product._id);
        const likeDislike = await Review.getLikeDislikeCount(product._id);

      
        const User = require('../models/userModel');
        const seller = await User.findUserById(product.sellerId);

        res.render('pages/client/product-detail',
        {
            product,
            reviews,
            averageRating: averageRating[0],
            likeDislike,
            seller
        });
    }
    catch (error)
    {
        console.error('Error fetching product:', error);
        res.status(500).send('Error fetching product');
    }
};