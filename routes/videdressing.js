const express = require('express');
const { query } = require('express-validator');
const { search, fetchListByUrl, fetchItem, buildSearchUrl } = require('../services/videdressing');

const router = express.Router();

// GET /api/videdressing/search?q=robe&p=1
router.get('/search', [
  query('q').optional().isString().trim().isLength({ min: 1, max: 100 }).withMessage('Requête invalide'),
  query('p').optional().isInt({ min: 1, max: 50 }).withMessage('Page invalide'),
  query('base').optional().isURL().withMessage('URL base invalide')
], async (req, res, next) => {
  try {
    const { q, p = 1, base } = req.query;
    const result = await search({ query: q || '', page: parseInt(p), baseUrl: base });
    res.json({ success: true, ...result });
  } catch (error) {
    if (error.response && error.response.status === 403) {
      return res.status(403).json({ success: false, message: 'Accès refusé par le site distant (peut-être un blocage anti-bot). Réessayez plus tard.' });
    }
    next(error);
  }
});

// GET /api/videdressing/list?url=https://www.videdressing.fr/search/?q=robe
router.get('/list', [
  query('url').isURL().withMessage('URL invalide')
], async (req, res, next) => {
  try {
    const { url } = req.query;
    const result = await fetchListByUrl(url);
    res.json({ success: true, ...result });
  } catch (error) {
    if (error.response && error.response.status === 403) {
      return res.status(403).json({ success: false, message: 'Accès refusé par le site distant (peut-être un blocage anti-bot). Réessayez plus tard.' });
    }
    next(error);
  }
});

// GET /api/videdressing/item?url=https://www.videdressing.fr/...
router.get('/item', [
  query('url').isURL().withMessage('URL invalide')
], async (req, res, next) => {
  try {
    const { url } = req.query;
    const result = await fetchItem(url);
    res.json({ success: true, ...result });
  } catch (error) {
    if (error.response && error.response.status === 403) {
      return res.status(403).json({ success: false, message: 'Accès refusé par le site distant (peut-être un blocage anti-bot). Réessayez plus tard.' });
    }
    next(error);
  }
});

// GET /api/videdressing/search-url?q=robe&p=1
router.get('/search-url', [
  query('q').optional().isString().trim().isLength({ min: 1, max: 100 }).withMessage('Requête invalide'),
  query('p').optional().isInt({ min: 1, max: 50 }).withMessage('Page invalide'),
  query('base').optional().isURL().withMessage('URL base invalide')
], (req, res) => {
  const { q, p = 1, base } = req.query;
  const url = buildSearchUrl(q || '', parseInt(p), base);
  res.json({ success: true, url });
});

module.exports = router;
