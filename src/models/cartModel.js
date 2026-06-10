const { getDB } = require('../data/db');
const { ObjectId } = require('mongodb');

function getOrCreateCart(userId)
{
    return getDB().collection('carts').findOne({ userId: new ObjectId(userId) });
}

function addToCart(userId, productId, quantity)
{
    const db = getDB();
    const userObjId = new ObjectId(userId);
    const productObjId = new ObjectId(productId);
    
    return db.collection('carts').updateOne(
        { userId: userObjId },
        {
            $push: {
                items: {
                    productId: productObjId,
                    quantity: quantity,
                    addedAt: new Date()
                }
            }
        },
        { upsert: true }
    );
}

function removeFromCart(userId, productId)
{
    const userObjId = new ObjectId(userId);
    const productObjId = new ObjectId(productId);
    
    return getDB().collection('carts').updateOne(
        { userId: userObjId },
        { $pull: { items: { productId: productObjId } } }
    );
}

function updateCartItemQuantity(userId, productId, quantity)
{
    const userObjId = new ObjectId(userId);
    const productObjId = new ObjectId(productId);
    
    if (quantity <= 0)
    {
        return removeFromCart(userId, productId);
    }
    
    return getDB().collection('carts').updateOne(
        { userId: userObjId, 'items.productId': productObjId },
        { $set: { 'items.$.quantity': quantity } }
    );
}

function clearCart(userId)
{
    return getDB().collection('carts').deleteOne({ userId: new ObjectId(userId) });
}

function getCartWithProducts(userId)
{
    const userObjId = new ObjectId(userId);
    const pipeline =
    [
        { $match: { userId: userObjId } },
        {
            $lookup:
            {
                from: 'products',
                localField: 'items.productId',
                foreignField: '_id',
                as: 'populatedItems'
            }
        }
    ];
    
    return getDB().collection('carts').aggregate(pipeline).toArray();
}

module.exports =
{
    getOrCreateCart,
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    clearCart,
    getCartWithProducts
};