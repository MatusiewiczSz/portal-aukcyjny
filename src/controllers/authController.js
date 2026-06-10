const User = require('../models/userModel');
const { hashPassword, verifyPassword } = require('../crypto/hash');
const { encrypt, decrypt } = require('../crypto/encrypt');

exports.loginForm = (req, res) =>
{
    res.render('pages/auth/login');
};


exports.login = async (req, res) =>
    {
    const user = await User.findUserByEmail(req.body.email);
    if (!user)
    {
        console.log('User not found:', req.body.email);
        return res.redirect('/auth/login');
    }

    if (!verifyPassword(req.body.password, user.password)) 
    {
        console.log('Password verification failed for:', req.body.email);
        return  res.redirect('/auth/login');
    }
    
    req.session.user =
    {
        id: user._id.toString(),
        role: user.role,
        email: user.email,
        name: user.name
    };
    
    console.log('Login successful:', { email: user.email, role: user.role, sessionId: req.sessionID, sessionUser: req.session.user });

    if (user.role === 'seller')
    {
        res.redirect('/seller/products');
    }
    else {
        res.redirect('/client/products');
    }
};

exports.logout = (req, res) =>
{
    req.session.destroy();
    res.redirect('/auth/login');
}

exports.registerForm = (req, res) =>
{
    res.render('pages/auth/register');
}

exports.register = async (req, res) =>
{
    const existing = await User.findUserByEmail(req.body.email);
    if (existing)
    {
        return res.redirect('/auth/register');
    };

    const userData =
    {
        email: req.body.email,
        password: hashPassword(req.body.password),
        name: req.body.name,
        role: req.body.role || 'client',
        address: encrypt(req.body.address || ''),
        city: encrypt(req.body.city || ''),
        zipCode: encrypt(req.body.zipCode || ''),
        phone: encrypt(req.body.phone || ''),
        createdAt: new Date()
    };

    await User.createUser(userData);

    res.redirect('/auth/login');

}