
import { promises as fs } from 'fs';
const path = './data/carts.json';

export default class CartManager {
  async getCarts() {
    try {
      const data = await fs.readFile(path, 'utf-8');
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  async saveCarts(carts) {
    await fs.writeFile(path, JSON.stringify(carts, null, 2));
  }

  async createCart() {
    const carts = await this.getCarts();
    const newCart = {
      id: (carts.length ? (Math.max(...carts.map(c=>Number(c.id))) + 1) : 1).toString(),
      products: []
    };
    carts.push(newCart);
    await this.saveCarts(carts);
    return newCart;
  }

  async getCartById(id) {
    const carts = await this.getCarts();
    return carts.find(c => String(c.id) === String(id));
  }

  async addProductToCart(cid, pid) {
    const carts = await this.getCarts();
    const cart = carts.find(c => String(c.id) === String(cid));
    if (!cart) return null;

    const existingProduct = cart.products.find(p => String(p.product) === String(pid));
    if (existingProduct) {
      existingProduct.quantity = Number(existingProduct.quantity) + 1;
    } else {
      cart.products.push({ product: String(pid), quantity: 1 });
    }
    await this.saveCarts(carts);
    return cart;
  }

  async removeProductFromCart(cid, pid) {
    const carts = await this.getCarts();
    const cart = carts.find(c => String(c.id) === String(cid));
    if (!cart) return null;
    const index = cart.products.findIndex(p => String(p.product) === String(pid));
    if (index === -1) return null;
    cart.products.splice(index,1);
    await this.saveCarts(carts);
    return cart;
  }

  async updateCartProducts(cid, productsArray) {
    const carts = await this.getCarts();
    const cart = carts.find(c => String(c.id) === String(cid));
    if (!cart) return null;
    // Expect productsArray = [{ product: 'id', quantity: N }, ...]
    cart.products = productsArray.map(p => ({ product: String(p.product), quantity: Number(p.quantity || 1) }));
    await this.saveCarts(carts);
    return cart;
  }

  async updateProductQuantity(cid, pid, quantity) {
    const carts = await this.getCarts();
    const cart = carts.find(c => String(c.id) === String(cid));
    if (!cart) return null;
    const prod = cart.products.find(p => String(p.product) === String(pid));
    if (!prod) return null;
    prod.quantity = Number(quantity);
    await this.saveCarts(carts);
    return cart;
  }

  async clearCart(cid) {
    const carts = await this.getCarts();
    const cart = carts.find(c => String(c.id) === String(cid));
    if (!cart) return null;
    cart.products = [];
    await this.saveCarts(carts);
    return cart;
  }
}
