const express = require('express');
const { requireUpdaterUser } = require('../middleware/updaterAuth');
const { signSkillBundle } = require('../services/skillBundleSigner');

function createUpdaterRouter(updaterService) {
    const router = express.Router();

    // Public client feed: desktop clients must be able to check for updates without dashboard login.
    router.get('/feed/latest.json', (_req, res) => {
        const { activeRelease } = updaterService.state();
        if (!activeRelease) return res.status(404).json({ error: 'No release has been published.' });
        return res.json(activeRelease);
    });

    // electron-updater-compatible YAML feed.
    router.get('/feed/latest.yml', (_req, res) => {
        const { activeRelease } = updaterService.state();
        if (!activeRelease) return res.status(404).type('text').send('No release has been published.');
        const safe = (value) => String(value).replace(/[\r\n]/g, ' ');
        const yml = [
            `version: ${safe(activeRelease.version)}`,
            'files:',
            `  - url: ${safe(activeRelease.downloadUrl)}`,
            `    sha512: ${safe(activeRelease.sha512)}`,
            ...(activeRelease.size ? [`    size: ${activeRelease.size}`] : []),
            `path: ${safe(activeRelease.fileName)}`,
            `sha512: ${safe(activeRelease.sha512)}`,
            `releaseDate: '${new Date(activeRelease.publishedAt).toISOString()}'`
        ].join('\n') + '\n';
        res.type('text/yaml').send(yml);
    });

    router.use(requireUpdaterUser);

    router.post('/skills/sign', (req, res, next) => {
        try {
            return res.json(signSkillBundle(req.body || {}, req.user.uid));
        } catch (error) { return next(error); }
    });

    router.get('/state', (_req, res) => res.json(updaterService.state()));

    router.post('/releases', (req, res, next) => {
        try {
            const userId = req.user.id || req.user.email || 'admin';
            return res.status(201).json(updaterService.publish(req.body || {}, userId));
        } catch (error) { return next(error); }
    });

    router.post('/releases/:key/promote', (req, res, next) => {
        try { return res.json(updaterService.promote(req.params.key)); }
        catch (error) { return next(error); }
    });

    router.delete('/releases/:key', (req, res, next) => {
        try { return res.json(updaterService.remove(req.params.key)); }
        catch (error) { return next(error); }
    });

    router.delete('/history', (_req, res, next) => {
        try { return res.json(updaterService.clearHistory()); }
        catch (error) { return next(error); }
    });

    router.post('/simulate', (req, res, next) => {
        try {
            return res.json(updaterService.simulate(String(req.body?.installedVersion || ''), req.body?.remoteVersion));
        } catch (error) { return next(error); }
    });

    return router;
}

module.exports = { createUpdaterRouter };