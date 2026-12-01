function requireUpdaterUser(req, res, next) {
    if (typeof req.isAuthenticated === 'function' && req.isAuthenticated() && req.user) {
        return next();
    }
    return res.status(401).json({ error: 'Please sign in again to manage releases.' });
}

module.exports = { requireUpdaterUser };