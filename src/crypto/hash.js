const crypto = require('crypto');

function getSalt ()
{
    if (!process.env.SALT)
    {
        throw new Error('SALT is missing');
    }

    const salt = Buffer.from(process.env.SALT.trim(), 'hex');

    if (salt.length !== 16)
    {
        throw new Error(`salt must be 16 bytes long ${salt.length}`);
    }
    return salt;
}

function hashPassword(password)
{
    const salt = getSalt();
    const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512');
    return hash.toString('hex');
}

function verifyPassword(password, hashedPassword)
{
    const salt = getSalt();
    const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512');
    return hash.toString('hex') === hashedPassword;
}

module.exports = { hashPassword, verifyPassword };