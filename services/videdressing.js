const axios = require('axios');
const cheerio = require('cheerio');

const DEFAULT_BASE_URLS = [
  'https://www.videdressing.fr',
  'https://www.videdressing.com'
];

const DEFAULT_AXIOS_OPTIONS = {
  timeout: 15000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
    'Cache-Control': 'no-cache'
  },
  maxRedirects: 5,
  validateStatus: (status) => status >= 200 && status < 400
};

function buildSearchUrl(query, page = 1, baseUrl = DEFAULT_BASE_URLS[0]) {
  const url = new URL('/search/', baseUrl);
  if (query) url.searchParams.set('q', query);
  if (page) url.searchParams.set('p', String(page));
  return url.toString();
}

function toAbsoluteUrl(base, href) {
  if (!href) return null;
  try {
    return new URL(href, base).toString();
  } catch {
    return href;
  }
}

function cleanText(text) {
  if (!text) return '';
  return text.replace(/\s+/g, ' ').trim();
}

function parsePrice(text) {
  const str = cleanText(text);
  const match = str.match(/([0-9][0-9\s.,]*)\s*(€|eur|eur\.|euro|euros)?/i);
  if (!match) return null;
  const number = match[1].replace(/\s/g, '').replace(',', '.');
  const amount = parseFloat(number);
  if (Number.isNaN(amount)) return null;
  const currency = match[2] ? 'EUR' : 'EUR';
  return { amount, currency };
}

function extractImage($el) {
  const img = $el.find('img').first();
  const candidates = [
    img.attr('src'),
    img.attr('data-src'),
    img.attr('data-lazy'),
    img.attr('data-original')
  ].filter(Boolean);
  return candidates[0] || null;
}

function parseListingHtml(html, baseUrl) {
  const $ = cheerio.load(html);

  // Candidate selectors for product cards (robust fallbacks)
  const cardSelectors = [
    '[data-testid="product-card"]',
    '.product-card',
    '.product',
    'article',
    'li'
  ];

  const results = [];
  const seenLinks = new Set();

  $(cardSelectors.join(', ')).each((_, el) => {
    const $card = $(el);

    // Find primary link
    let $link = $card.find('a[href]').first();
    if (!$link.length) return;

    const href = $link.attr('href');
    const url = toAbsoluteUrl(baseUrl, href);
    if (!url || seenLinks.has(url)) return;

    // Heuristic to skip non-product links
    if (!/videdressing\./i.test(url)) return;

    // Extract title
    const title = cleanText(
      $card.find('h2, h3, .title, [data-testid="product-title"]').first().text() ||
      $link.attr('title') ||
      $card.find('img').attr('alt') ||
      $link.text()
    );

    // Extract price
    const priceText = cleanText(
      $card.find('.price, .Price, [class*="price" i], [data-testid="product-price"]').first().text()
    );
    const price = parsePrice(priceText);

    // Extract brand if present
    const brand = cleanText(
      $card.find('.brand, .Brand, [class*="brand" i]').first().text()
    ) || null;

    // Extract image
    const image = extractImage($card);

    // Keep only plausible items (must have title and link; price optional)
    if (title && url) {
      seenLinks.add(url);
      results.push({
        title,
        price,
        brand,
        image,
        url
      });
    }
  });

  return results;
}

function parseItemDetailsHtml(html, baseUrl) {
  const $ = cheerio.load(html);
  const title = cleanText(
    $('h1, [data-testid="product-title"], .product-title').first().text()
  );

  const priceText = cleanText(
    $('.price, .Price, [data-testid="product-price"], .product-price').first().text()
  );
  const price = parsePrice(priceText);

  const description = cleanText(
    $('[data-testid="product-description"], .description, .product-description, [itemprop="description"]').first().text()
  ) || null;

  const images = [];
  const imageSelectors = [
    '[data-testid="image-gallery"] img',
    '.product-gallery img',
    '.gallery img',
    'img'
  ];
  $(imageSelectors.join(', ')).each((_, el) => {
    const src = $(el).attr('src') || $(el).attr('data-src') || $(el).attr('data-lazy') || $(el).attr('data-original');
    if (src) images.push(toAbsoluteUrl(baseUrl, src));
  });

  // Deduplicate images
  const uniqueImages = Array.from(new Set(images));

  // Attributes such as size, condition, brand
  const attributes = {};
  $('[class*="attribute" i], [data-testid*="attribute" i], .product-attributes li').each((_, el) => {
    const key = cleanText($(el).find('strong, .label, .key').first().text());
    const value = cleanText($(el).find('.value').first().text() || $(el).text());
    if (key && value) attributes[key] = value;
  });

  return {
    title: title || null,
    price: price || null,
    description,
    images: uniqueImages,
    attributes
  };
}

async function fetchHtml(targetUrl) {
  const response = await axios.get(targetUrl, DEFAULT_AXIOS_OPTIONS);
  return response.data;
}

async function search({ query, page = 1, baseUrl = DEFAULT_BASE_URLS[0] }) {
  const url = buildSearchUrl(query, page, baseUrl);
  const html = await fetchHtml(url);
  const items = parseListingHtml(html, baseUrl);
  return { url, items };
}

async function fetchListByUrl(url) {
  const base = (() => { try { return new URL(url).origin; } catch { return DEFAULT_BASE_URLS[0]; } })();
  const html = await fetchHtml(url);
  const items = parseListingHtml(html, base);
  return { url, items };
}

async function fetchItem(url) {
  const base = (() => { try { return new URL(url).origin; } catch { return DEFAULT_BASE_URLS[0]; } })();
  const html = await fetchHtml(url);
  const details = parseItemDetailsHtml(html, base);
  return { url, ...details };
}

module.exports = {
  buildSearchUrl,
  search,
  fetchListByUrl,
  fetchItem
};
