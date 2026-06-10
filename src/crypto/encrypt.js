const crypto = require('crypto');

const algorithm = 'aes-256-cbc';
 
function getKey ()
{
    if (!process.env.CRYPTO_KEY)
    {
        throw new Error('CRYPTO_KEY is missing');
    }

    const key = Buffer.from(process.env.CRYPTO_KEY, 'hex');

    if (key.length !== 32)
    {
        throw new Error(`CRYPTO_KEY must be 32 bytes long ${key.length}`);
    }
    return key;
}

function encrypt(text)
{
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algorithm, getKey(), iv);
    const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
}

function decrypt(enc)
{
    const parts = enc.split(':');
    if (parts.length !== 2) return '';
    const iv = Buffer.from(parts[0], 'hex');
    const encryptedText = Buffer.from(parts[1], 'hex');
    const decipher = crypto.createDecipheriv(algorithm, getKey(), iv);
    const decrypted = Buffer.concat([decipher.update(encryptedText), decipher.final()]);
    return decrypted.toString('utf8');
}

module.exports = { encrypt, decrypt };