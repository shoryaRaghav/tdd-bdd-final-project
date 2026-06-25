const express = require('express');
const { Product, Category, sequelize } = require('../models/product');
const { Op } = require('sequelize');
const { validateProduct, checkContentType } = require('../middleware/validation');

const router = express.Router();

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.status(200).json({ status: 200, message: 'OK' });
});

/**
 * CREATE A NEW PRODUCT
 */
router.post('/', checkContentType('application/json'), validateProduct, async (req, res) => {
  try {

    
    const product = await Product.create(req.body);

    
    const location = `/api/products/${product.id}`;
    res.status(201)
       .location(location)
       .json(product.serialize());
       
  } catch (error) {

    res.status(400).json({ 
      error: 'Bad Request', 
      message: error.message 
    });
  }
});

// READ PRODUCT
router.get('/:id', async (req, res) => {
  const product = await Product.findByPk(req.params.id);

  if (!product) {
    return res.status(404).json({ error: 'Not Found' });
  }

  res.status(200).json(product.serialize());
});

// UPDATE PRODUCT
router.put('/:id', checkContentType('application/json'), validateProduct, async (req, res) => {
  const product = await Product.findByPk(req.params.id);

  if (!product) {
    return res.status(404).json({ error: 'Not Found' });
  }

  await product.update(req.body);
  res.status(200).json(product.serialize());
});

// DELETE PRODUCT
router.delete('/:id', async (req, res) => {
  const product = await Product.findByPk(req.params.id);

  if (!product) {
    return res.status(404).json({ error: 'Not Found' });
  }

  await product.destroy();
  res.status(204).send();
});

// LIST PRODUCTS
router.get('/', async (req, res) => {
  let products;

  if (req.query.name) {
    products = await Product.findByName(req.query.name);
  } else if (req.query.category) {
    products = await Product.findByCategory(req.query.category);
  } else if (req.query.available !== undefined) {
    const available = req.query.available === 'true';
    products = await Product.findByAvailability(available);
  } else {
    products = await Product.findAll();
  }

  res.status(200).json(products.map(p => p.serialize()));
});

module.exports = router;