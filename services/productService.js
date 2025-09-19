import { promises as fs } from 'fs';

export default class ProductService {
  constructor(path) {
    this.path = path;
  }

  async _readFile() {
    try {
      const content = await fs.readFile(this.path, 'utf-8');
      return JSON.parse(content);
    } catch (e) {
      return [];
    }
  }

  async _writeFile(data) {
    await fs.writeFile(this.path, JSON.stringify(data, null, 2), 'utf-8');
  }

  async getProducts() {
    return await this._readFile();
  }

  async addProduct(product) {
    const products = await this._readFile();
    const newId = products.length ? String(Number(products[products.length-1].id) + 1) : '1';
    const newProduct = {
      id: newId,
      title: product.title || 'Untitled',
      description: product.description || '',
      code: product.code || '',
      price: Number(product.price) || 0,
      status: product.status !== undefined ? !!product.status : true,
      stock: Number(product.stock) || 0,
      category: product.category || '',
      thumbnails: product.thumbnails || []
    };
    products.push(newProduct);
    await this._writeFile(products);
    return newProduct;
  }

  async deleteProduct(id) {
    const products = await this._readFile();
    const filtered = products.filter(p => String(p.id) !== String(id));
    await this._writeFile(filtered);
    return true;
  }
}