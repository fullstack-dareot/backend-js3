import express from 'express';
import http from 'http';
import { Server as IOServer } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import ProductService from './services/productService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new IOServer(server);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

import exphbs from 'express-handlebars';
app.engine('handlebars', exphbs.engine({ defaultLayout: 'main' }));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

const productService = new ProductService(path.join(__dirname, 'data', 'products.json'));

app.get('/', async (req, res) => {
  const products = await productService.getProducts();
  res.render('home', { products });
});

app.get('/realtimeproducts', async (req, res) => {
  const products = await productService.getProducts();
  res.render('realTimeProducts', { products });
});

app.post('/api/products', async (req, res) => {
  const newProduct = req.body;
  const created = await productService.addProduct(newProduct);
  io.emit('productsUpdated', await productService.getProducts());
  res.status(201).json(created);
});

app.delete('/api/products/:pid', async (req, res) => {
  const pid = req.params.pid;
  await productService.deleteProduct(pid);
  io.emit('productsUpdated', await productService.getProducts());
  res.status(204).send();
});

io.on('connection', (socket) => {
  console.log('Nuevo cliente conectado', socket.id);

  socket.emit('productsUpdated', productService.getProducts());

  socket.on('createProduct', async (data) => {
    await productService.addProduct(data);
    io.emit('productsUpdated', await productService.getProducts());
  });

  socket.on('deleteProduct', async (id) => {
    await productService.deleteProduct(String(id));
    io.emit('productsUpdated', await productService.getProducts());
  });

  socket.on('disconnect', () => {
    console.log('Cliente desconectado', socket.id);
  });
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`Servidor con Handlebars y Socket.io escuchando en http://localhost:${PORT}`);
});