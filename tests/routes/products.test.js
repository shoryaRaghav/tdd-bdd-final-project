const request = require('supertest');
const app = require('../../src/app');
const { Product } = require('../../src/models/product');
const { ProductFactory } = require('../factories');
const BASE_URL = '/api/products';

describe('Product Routes', () => {

  
  /**
   * Utility function to bulk create products
   */
  async function createProducts(count = 1) {
    const products = [];
    for (let i = 0; i < count; i++) {
      const productData = ProductFactory.build();
      const product = await Product.create(productData);
      products.push(product);
    }
    return products;
  }
  
  /**
   * Utility function to get product count
   */
  async function getProductCount() {
    const response = await request(app)
      .get(BASE_URL)
      .expect(200);
    return response.body.length;
  }
  
  describe('Basic Endpoints', () => {
    test('should return the index page', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);
      
      expect(response.text).toContain('Product Catalog Administration');
    });
    
    test('should be healthy', async () => {
      const response = await request(app)
        .get(`${BASE_URL}/health`)
        .expect(200);
      
      expect(response.body.message).toBe('OK');
    });
  });

  
  
  describe('CREATE Product', () => {
    test('should create a new product', async () => {
      const testProduct = ProductFactory.build();

      
      const response = await request(app)
        .post(BASE_URL)
        .send(testProduct)
        .expect(201);
      
      // Make sure location header is set
      expect(response.headers.location).toBeDefined();
      
      // Check the data is correct
      const newProduct = response.body;
      expect(newProduct.name).toBe(testProduct.name);
      expect(newProduct.description).toBe(testProduct.description);
      expect(newProduct.price).toBe(testProduct.price);
      expect(newProduct.available).toBe(testProduct.available);
      expect(newProduct.category).toBe(testProduct.category);
      
      
      
      
    });
    
    test('should not create a product without a name', async () => {
      const productData = ProductFactory.build();
      delete productData.name;
      

      
      const response = await request(app)
        .post(BASE_URL)
        .send(productData)
        .expect(400);
      
      expect(response.body.error).toBe('Validation Error');
    });
    
    test('should not create a product with no Content-Type', async () => {
      await request(app)
        .post(BASE_URL)
        .send('bad data')
        .expect(415);
    });
    
    test('should not create a product with wrong Content-Type', async () => {
      await request(app)
        .post(BASE_URL)
        .set('Content-Type', 'text/plain')
        .send('some plain text data')
        .expect(415);
    });

    test('should proceed if content type is correct but has extra parameters', async () => {
      const productData = ProductFactory.build();
      const response = await request(app)
        .post(BASE_URL)
        .set('Content-Type', 'application/json; charset=utf-8')
        .send(productData);

      // We expect a 201, not a 415, because the base type is correct.
      expect(response.status).toBe(201);
    });
  });


  // ADD TEST HERE

  describe('READ Product', () => {
    test('should get a single product', async () => {
      const products = await createProducts(1);
      const testProduct = products[0];

      const response = await request(app)
        .get(`${BASE_URL}/${testProduct.id}`)
        .expect(200);

      expect(response.body.id).toBe(testProduct.id);
      expect(response.body.name).toBe(testProduct.name);
    });

    test('should not get a product that is not found', async () => {
      await request(app)
        .get(`${BASE_URL}/99999`)
        .expect(404);
    });
  });

  describe('UPDATE Product', () => {
    test('should update a product', async () => {
      const products = await createProducts(1);
      const product = products[0];

      const response = await request(app)
        .put(`${BASE_URL}/${product.id}`)
        .send({
          name: product.name,
          description: 'Updated Desc',
          price: product.price,
          available: product.available,
          category: product.category
        })
        .expect(200);

      expect(response.body.description).toBe('Updated Desc');
    });
  });

  describe('DELETE Product', () => {
    test('should delete a product', async () => {
      const products = await createProducts(1);
      const product = products[0];

      await request(app)
        .delete(`${BASE_URL}/${product.id}`)
        .expect(204);
    });
  });

  describe('LIST Products', () => {
    test('should list all products', async () => {
      await createProducts(5);

      const response = await request(app)
        .get(BASE_URL)
        .expect(200);

      expect(response.body.length).toBe(5);
    });

    test('should list products by name', async () => {
      const products = await createProducts(5);
      const name = products[0].name;

      const response = await request(app)
        .get(`${BASE_URL}?name=${name}`)
        .expect(200);

      response.body.forEach(p => expect(p.name).toBe(name));
    });

    test('should list products by category', async () => {
      const products = await createProducts(5);
      const category = products[0].category;

      const response = await request(app)
        .get(`${BASE_URL}?category=${category}`)
        .expect(200);

      response.body.forEach(p => expect(p.category).toBe(category));
    });

    test('should list products by availability', async () => {
      const products = await createProducts(5);
      const available = products[0].available;

      const response = await request(app)
        .get(`${BASE_URL}?available=${available}`)
        .expect(200);

      response.body.forEach(p => expect(p.available).toBe(available));
    });
  });
    
  
});