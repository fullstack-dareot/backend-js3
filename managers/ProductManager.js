import { promises as fs } from 'fs';
const path = './data/products.json';

export default class ProductManager {
  async getProducts() {
    try {
      const data = await fs.readFile(path, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }

  async getProductById(id) {
    const products = await this.getProducts();
    return products.find(p => p.id === id);
  }

  async addProduct(productData) {
    const products = await this.getProducts();
    const newProduct = {
      id: Date.now().toString(),
      status: true,
      ...productData
    };
    products.push(newProduct);
    await fs.writeFile(path, JSON.stringify(products, null, 2));
    return newProduct;
  }

  async updateProduct(id, updatedData) {
    const products = await this.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return null;

    products[index] = { ...products[index], ...updatedData, id };
    await fs.writeFile(path, JSON.stringify(products, null, 2));
    return products[index];
  }

  async deleteProduct(id) {
    let products = await this.getProducts();
    products = products.filter(p => p.id !== id);
    await fs.writeFile(path, JSON.stringify(products, null, 2));
  }

  async deleteProductByTitle(title) {
    const products = await this.getProducts();
    const index = products.findIndex(p => p.title === title);
    if (index === -1) return null;
    products.splice(index, 1);
    await fs.promises.writeFile(this.path, JSON.stringify(products, null, 2));
    return true;
  }
}
