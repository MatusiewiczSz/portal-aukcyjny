const { getDB } = require('../data/db');
const { ObjectId } = require('mongodb');

function createOrder(order)
{
    const orderWithDefaults =
    {
        ...order,
        createdAt: new Date(),
        status: 'pending',
        items: order.items || []
    };
    return getDB().collection('orders').insertOne(orderWithDefaults);
}

function getOrderById(id)
{
    return getDB().collection('orders').findOne({ _id: new ObjectId(id) });
}

function getOrdersByBuyerId(buyerId)
{
    return getDB().collection('orders')
        .find({ buyerId: new ObjectId(buyerId) })
        .sort({ createdAt: -1 })
        .toArray();
}

function getOrdersBySellerId(sellerId)
{
    return getDB().collection('orders')
        .find({ 'items.sellerId': new ObjectId(sellerId) })
        .sort({ createdAt: -1 })
        .toArray();
}

function updateOrderStatus(id, status)
{
    return getDB().collection('orders').updateOne(
        { _id: new ObjectId(id) },
        { $set: { status, updatedAt: new Date() } }
    );
}

function updateOrder(id, updates)
{
    return getDB().collection('orders').updateOne(
        { _id: new ObjectId(id) },
        { $set: { ...updates, updatedAt: new Date() } }
    );
}

module.exports =
{
    createOrder,
    getOrderById,
    getOrdersByBuyerId,
    getOrdersBySellerId,
    updateOrderStatus,
    updateOrder
};