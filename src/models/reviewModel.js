const { getDB } = require('../data/db');
const { ObjectId } = require('mongodb');

function createReview(review)
{
    const reviewWithDefaults =
    {
        ...review,
        createdAt: new Date(),
        ratingType: review.ratingType || 'stars' 
    };

    return getDB().collection('reviews').insertOne(reviewWithDefaults);
}

function getReviewById(id)
{
    return getDB().collection('reviews').findOne({ _id: new ObjectId(id) });
}

function getProductReviews(productId)
{
    return getDB().collection('reviews')
        .find({ productId: new ObjectId(productId) })
        .sort({ createdAt: -1 })
        .toArray();
}

function getSellerReviews(sellerId)
{
    return getDB().collection('reviews')
        .find({ sellerId: new ObjectId(sellerId) })
        .sort({ createdAt: -1 })
        .toArray();
}

function getUserReviewForProduct(userId, productId)
{
    return getDB().collection('reviews').findOne({
        userId: new ObjectId(userId),
        productId: new ObjectId(productId)
    });
}

function updateReview(id, updates)
{
    return getDB().collection('reviews').updateOne(
        { _id: new ObjectId(id) },
        { $set: { ...updates, updatedAt: new Date() } }
    );
}

function deleteReview(id)
{
    return getDB().collection('reviews').deleteOne({ _id: new ObjectId(id) });
}

function getAverageRating(productId)
{
    const pipeline =
    [
        { $match: { productId: new ObjectId(productId), ratingType: 'stars' } },
        { $group: { _id: null, averageRating: { $avg: '$rating' }, count: { $sum: 1 } } }
    ];

    return getDB().collection('reviews').aggregate(pipeline).toArray();
}

function getLikeDislikeCount(productId)
{
    const pipeline =
    [
        { $match: { productId: new ObjectId(productId), ratingType: 'like' } },
        { $group: { _id: '$likeDislike', count: { $sum: 1 } } }
    ];
    
    return getDB().collection('reviews').aggregate(pipeline).toArray();
}

module.exports =
{
    createReview,
    getReviewById,
    getProductReviews,
    getSellerReviews,
    getUserReviewForProduct,
    updateReview,
    deleteReview,
    getAverageRating,
    getLikeDislikeCount
};