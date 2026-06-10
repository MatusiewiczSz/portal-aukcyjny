const Review = require('../models/reviewModel');
const Product = require('../models/productModel');
const Order = require('../models/orderModel');
const { ObjectId } = require('mongodb');

exports.addReview = async (req, res) =>
{
    try
    {
        const userId = req.session.user.id;
        const { productId, orderId, rating, comment, ratingType } = req.body;

        if (req.session.user.role !== 'client')
        {
            return res.status(403).json({ error: 'Only clients can add reviews' });
        }

        
        const product = await Product.getProductById(productId);
        if (!product)
        {
            return res.status(404).json({ error: 'Product not found' });
        }

       
        const order = await Order.getOrderById(orderId);
        if (!order || order.buyerId.toString() !== userId)
        {
            return res.status(403).json({ error: 'Invalid order' });
        }

       
        const existing = await Review.getUserReviewForProduct(userId, productId);
        if (existing)
        {
            return res.status(400).json({ error: 'You already reviewed this product' });
        }

        const reviewData =
        {
            userId: new ObjectId(userId),
            productId: new ObjectId(productId),
            orderId: new ObjectId(orderId),
            sellerId: product.sellerId,
            ratingType: ratingType || (rating ? 'stars' : 'like'),
            comment: comment || '',
            createdAt: new Date()
        };

        if (ratingType === 'stars' || rating)
        {
            reviewData.rating = parseInt(rating);
        }
        else if (ratingType === 'like')
        {
            reviewData.likeDislike = req.body.likeDislike === 'like' ? 'like' : 'dislike';
        }

        await Review.createReview(reviewData);
        res.json({ success: true, message: 'Review added successfully' });
    }
    catch (error)
    {
        console.error('Error adding review:', error);
        res.status(500).json({ error: 'Error adding review' });
    }
};

exports.getProductReviews = async (req, res) =>
{
    try
    {
        const { productId } = req.params;
        const reviews = await Review.getProductReviews(productId);
        const averageRating = await Review.getAverageRating(productId);
        const likeDislike = await Review.getLikeDislikeCount(productId);

        res.json({
            reviews,
            averageRating: averageRating[0],
            likeDislike
        });
    }
    catch (error)
    {
        console.error('Error fetching reviews:', error);
        res.status(500).json({ error: 'Error fetching reviews' });
    }
};

exports.getSellerReviews = async (req, res) =>
{
    try
    {
        const sellerId = req.session.user.id;
        const reviews = await Review.getSellerReviews(sellerId);

        res.render('pages/seller/reviews', { reviews });
    }
    catch (error)
    {
        console.error('Error fetching reviews:', error);
        res.status(500).send('Error fetching reviews');
    }
};

exports.deleteReview = async (req, res) =>
{
    try
    {
        const userId = req.session.user.id;
        const { reviewId } = req.params;

        const review = await Review.getReviewById(reviewId);
        if (!review) return res.status(404).json({ error: 'Review not found' });

       
        if (review.userId.toString() !== userId) return res.status(403).json({ error: 'Unauthorized' });
            

        await Review.deleteReview(reviewId);
        res.json({ success: true });
    }
    catch (error)
    {
        console.error('Error deleting review:', error);
        res.status(500).json({ error: 'Error deleting review' });
    }
};

exports.updateReview = async (req, res) =>
{
    try
    {
        const userId = req.session.user.id;
        const { reviewId } = req.params;
        const { rating, comment, likeDislike } = req.body;

        const review = await Review.getReviewById(reviewId);
        if (!review) return res.status(404).json({ error: 'Review not found' });

        
        if (review.userId.toString() !== userId) return res.status(403).json({ error: 'Unauthorized' });

        const updates = { comment };
        if (review.ratingType === 'stars' && rating)
        {
            updates.rating = parseInt(rating);
        }
        else if (review.ratingType === 'like' && likeDislike)
        {
            updates.likeDislike = likeDislike;
        }

        await Review.updateReview(reviewId, updates);
        res.json({ success: true });
    }
    catch (error)
    {
        console.error('Error updating review:', error);
        res.status(500).json({ error: 'Error updating review' });
    }
};

module.exports = exports;