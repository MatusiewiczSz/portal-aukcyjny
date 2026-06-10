const { getDB } = require('../data/db');
const { ObjectId } = require('mongodb');

function createProduct(product)
{
    return getDB().collection('products').insertOne(product);
}

function getAllProducts(filter = {}, sort = {}, skip = 0, limit = 10)
{
    return getDB().collection('products')
        .find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .toArray();
}

function getProductById(id)
{
    return getDB().collection('products').findOne({ _id: new ObjectId(id) });
}

function getProductsBySellerID(sellerId)
{
    return getDB().collection('products').find({ sellerId: new ObjectId(sellerId) }).toArray();
}

function updateProduct(id, updates)
{
    return getDB().collection('products').updateOne(
        { _id: new ObjectId(id) },
        { $set: updates }
    );
}

function deleteProduct(id)
{
    return getDB().collection('products').deleteOne({ _id: new ObjectId(id) });
}

function countProducts(filter = {})
{
    return getDB().collection('products').countDocuments(filter);
}

function searchProducts(query, filter = {})
{
    const searchFilter = {
        ...filter,
        $or: [
            { name: { $regex: query, $options: 'i' } },
            { description: { $regex: query, $options: 'i' } }
        ]
    };
    return getDB().collection('products').find(searchFilter).toArray();
}

module.exports =
{
    createProduct,
    getAllProducts,
    getProductById,
    getProductsBySellerID,
    updateProduct,
    deleteProduct,
    countProducts,
    searchProducts
};