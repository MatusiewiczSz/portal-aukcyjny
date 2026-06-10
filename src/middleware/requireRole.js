module.exports = allowed => (req, res, next) =>
{
    const userRole = req.session && req.session.user && req.session.user.role;

    console.log('DEBUG requireRole:', { allowed, userRole, hasUser: !!req.session?.user, sessionId: req.sessionID });
    
    if (!userRole) return res.status(403).send('Forbidden - No user role');

    const ok = Array.isArray(allowed) ? allowed.includes(userRole) : userRole === allowed;

    if (!ok) return res.status(403).send(`Forbidden - Role ${userRole} not allowed. Expected: ${allowed}`);
    
    next();
};