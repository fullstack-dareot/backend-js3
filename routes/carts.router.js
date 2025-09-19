
import { Router } from 'express';
import CartManager from '../managers/CartManager.js';
import ProductManager from '../managers/ProductManager.js';

const router = Router();
const cartManager = new CartManager();
const productManager = new ProductManager();

// create cart
router.post('/', async (req, res) => {
  const cart = await cartManager.createCart();
  res.status(201).json(cart);
});

// get cart with populated products
router.get('/:cid', async (req, res) => {
  const cart = await cartManager.getCartById(req.params.cid);
  if (!cart) return res.status(404).send('Carrito no encontrado');

  // populate product details
  const productsList = await productManager.getProducts();
  const populated = {
    ...cart,
    products: cart.products.map(item => {
      const prod = productsList.find(p => String(p.id) === String(item.product));
      return { product: prod || item.product, quantity: item.quantity };
    })
  };
  res.json(populated);
});

// add product to cart (existing)
router.post('/:cid/product/:pid', async (req, res) => {
  const updatedCart = await cartManager.addProductToCart(req.params.cid, req.params.pid);
  updatedCart ? res.json(updatedCart) : res.status(404).send('Error al agregar producto');
});

// DELETE api/carts/:cid/products/:pid -> remove product from cart
router.delete('/:cid/products/:pid', async (req, res) => {
  const result = await cartManager.removeProductFromCart(req.params.cid, req.params.pid);
  result ? res.json({ status: 'success' }) : res.status(404).send('Carrito o producto no encontrado');
});

// PUT api/carts/:cid -> replace all products with provided array
router.put('/:cid', async (req, res) => {
  const products = req.body.products;
  if (!Array.isArray(products)) return res.status(400).send('Se espera un arreglo de productos');
  const updated = await cartManager.updateCartProducts(req.params.cid, products);
  updated ? res.json(updated) : res.status(404).send('Carrito no encontrado');
});

// PUT api/carts/:cid/products/:pid -> update quantity only
router.put('/:cid/products/:pid', async (req, res) => {
  const { quantity } = req.body;
  if (quantity === undefined) return res.status(400).send('Falta la cantidad en el body');
  const updated = await cartManager.updateProductQuantity(req.params.cid, req.params.pid, Number(quantity));
  updated ? res.json(updated) : res.status(404).send('Carrito o producto no encontrado');
});

// DELETE api/carts/:cid -> clear all products
router.delete('/:cid', async (req, res) => {
  const result = await cartManager.clearCart(req.params.cid);
  result ? res.json({ status: 'success' }) : res.status(404).send('Carrito no encontrado');
});

export default router;
