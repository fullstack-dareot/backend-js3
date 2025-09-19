
import { Router } from 'express';
import ProductManager from '../managers/ProductManager.js';
import url from 'url';

const router = Router();
const productManager = new ProductManager();

function buildLink(baseUrl, query, page) {
  const q = new URLSearchParams(query);
  q.set('page', page);
  return baseUrl + '?' + q.toString();
}

router.get('/', async (req, res) => {
  const { limit = 10, page = 1, sort, query } = req.query;
  const limitNum = parseInt(limit) || 10;
  const pageNum = parseInt(page) || 1;

  let products = await productManager.getProducts();

  if (query) {
    const q = String(query).toLowerCase();
    products = products.filter(p => {
      if (p.category && String(p.category).toLowerCase() === q) return true;
      if ((p.stock !== undefined) && (q === 'available' || q === 'disponible')) return p.stock > 0;
      if ((p.status !== undefined) && (q === 'true' || q === 'false')) return String(p.status) === q;
      return String(p.title || '').toLowerCase().includes(q) || String(p.description || '').toLowerCase().includes(q);
    });
  }

  // sort by price
  if (sort === 'asc' || sort === 'desc') {
    products.sort((a,b) => {
      const pa = Number(a.price || 0);
      const pb = Number(b.price || 0);
      return sort === 'asc' ? pa - pb : pb - pa;
    });
  }

  const totalItems = products.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limitNum));
  const currentPage = Math.min(Math.max(1, pageNum), totalPages);

  const start = (currentPage -1) * limitNum;
  const payload = products.slice(start, start + limitNum);

  const hasPrevPage = currentPage > 1;
  const hasNextPage = currentPage < totalPages;

  const fullUrl = req.protocol + '://' + req.get('host') + req.baseUrl + req.path;
  const baseUrl = req.protocol + '://' + req.get('host') + req.originalUrl.split('?')[0];

  const queryObj = {...req.query};
  const prevLink = hasPrevPage ? buildLink(baseUrl, queryObj, currentPage -1) : null;
  const nextLink = hasNextPage ? buildLink(baseUrl, queryObj, currentPage +1) : null;

  res.json({
    status: 'success',
    payload,
    totalPages,
    prevPage: hasPrevPage ? currentPage -1 : null,
    nextPage: hasNextPage ? currentPage +1 : null,
    page: currentPage,
    hasPrevPage,
    hasNextPage,
    prevLink,
    nextLink
  });
});

router.get('/:pid', async (req, res) => {
  const product = await productManager.getProductById(req.params.pid);
  product ? res.json(product) : res.status(404).send('Producto no encontrado');
});

router.post('/', async (req, res) => {
  const product = await productManager.addProduct(req.body);
  res.status(201).json(product);
});

router.put('/:pid', async (req, res) => {
  const updated = await productManager.updateProduct(req.params.pid, req.body);
  updated ? res.json(updated) : res.status(404).send('Producto no encontrado');
});

router.delete('/:pid', async (req, res) => {
  await productManager.deleteProduct(req.params.pid);
  res.status(204).send();
});

export default router;
