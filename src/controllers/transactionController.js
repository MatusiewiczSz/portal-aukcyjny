const Transaction = require('../models/transactionModel');
const { encrypt, decrypt } = require('../crypto/encrypt');

exports.newForm = (req, res) =>
{
    res.render('pages/transaction/new');
};

exports.create = async (req, res) =>
{
    await Transaction.createTransaction({
        accountHolder: req.session.user.name,
        accountNumber: encrypt(req.body.accountNumber),
        amount: parseFloat(req.body.amount) || 0,
        note: encrypt(req.body.note || ''),
        date: new Date(req.body.date),
    });
    res.redirect('/transactions/new');
};

exports.list = async (req, res) =>
{
    const transactions = await Transaction.getAllTransactions();

    const decrypted = transactions.map(t =>
    ({
        _id: t._id,
        accountNumber: t.accountNumber ? decrypt(t.accountNumber) : '',
        amount: t.amount || 0,
        date: t.date,
        note: t.note ? decrypt(t.note) : ''
    }));
    
    res.render('pages/transaction/list', { transactions: decrypted });
};