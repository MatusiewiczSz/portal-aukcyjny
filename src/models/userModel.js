const {getDB} = require('../data/db');

function findUserByEmail(email)
{
    return getDB().collection('users').findOne({ email });
}

function findUserById(id)
{
    const { ObjectId } = require('mongodb');
    return getDB().collection('users').findOne({ _id: new ObjectId(id) });
}

function createUser(user)
{
    return getDB().collection('users').insertOne(user);
}

function updateUser(id, updates)
{
    const { ObjectId } = require('mongodb');
    return getDB().collection('users').updateOne(
        { _id: new ObjectId(id) },
        { $set: updates }
    );
}

module.exports = { findUserByEmail, findUserById, createUser, updateUser };