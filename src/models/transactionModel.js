const { getDB } = require('../data/db');

function createTransaction(transaction)
{
    return getDB().collection('transactions').insertOne(transaction);
}

function getAllTransactions()
{
    return getDB().collection('transactions').find().toArray();
}

module.exports = { createTransaction, getAllTransactions };