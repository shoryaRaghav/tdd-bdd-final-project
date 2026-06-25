const { Product, Category } = require('../../src/models/product');
const { sequelize } = require('../../src/database/connection');
const { ProductFactory } = require('../factories');

describe('Product Model', () => {


  
  describe('Product Creation', () => {
    test('should create a product and assert that it exists', () => {
      const productData = {
        name: 'Fedora',
        description: 'A red hat',
        price: 12.50,
        available: true,
        category: Category.CLOTHS
      };
      
      const product = new Product(productData);
      
      expect(product).toBeDefined();
      expect(product.id).toBeNull(); // Not saved yet
      expect(product.name).toBe('Fedora');
      expect(product.description).toBe('A red hat');
      expect(product.available).toBe(true);
      expect(product.price).toBe(12.50);
      expect(product.category).toBe(Category.CLOTHS);
    });
    
    test('should add a product to the database', async () => {
      // Check database is empty
      const products = await Product.findAll();
      expect(products).toEqual([]);
      
      // Create product using factory
      const productData = ProductFactory.build();
      delete productData.id; // Remove ID so database assigns one
      
      const product = await Product.create(productData);
      
      // Assert that it was assigned an id and shows up in the database
      expect(product.id).toBeDefined();
      
      const allProducts = await Product.findAll();
      expect(allProducts.length).toBe(1);
      
      // Check that it matches the original product
      const newProduct = allProducts[0];
      expect(newProduct.name).toBe(productData.name);
      expect(newProduct.description).toBe(productData.description);
      expect(parseFloat(newProduct.price)).toBe(productData.price);
      expect(newProduct.available).toBe(productData.available);
      expect(newProduct.category).toBe(productData.category);
    });
  });
  
  //
  // ADD YOUR TEST CASES HERE
  //

  test('should read a product', async () => {
    const productData = ProductFactory.build();
    const created = await Product.create(productData);

    const found = await Product.findByPk(created.id);

    expect(found).toBeDefined();
    expect(found.id).toBe(created.id);
    expect(found.name).toBe(productData.name);
    expect(found.description).toBe(productData.description);
  });

  test('should update a product', async () => {
    const productData = ProductFactory.build();
    const product = await Product.create(productData);

    product.description = "Updated Description";
    await product.save();

    const updated = await Product.findByPk(product.id);

    expect(updated.id).toBe(product.id);
    expect(updated.description).toBe("Updated Description");
  });

  test('should delete a product', async () => {
    const product = await Product.create(ProductFactory.build());

    await product.destroy();

    const found = await Product.findByPk(product.id);
    expect(found).toBeNull();
  });

  test('should list all products', async () => {
    let products = await Product.findAll();
    expect(products.length).toBe(0);

    for (let i = 0; i < 5; i++) {
      await Product.create(ProductFactory.build());
    }

    products = await Product.findAll();
    expect(products.length).toBe(5);
  });

  test('should find product by name', async () => {
    const products = [];
    for (let i = 0; i < 5; i++) {
      products.push(await Product.create(ProductFactory.build()));
    }

    const name = products[0].name;
    const count = products.filter(p => p.name === name).length;

    const found = await Product.findByName(name);

    expect(found.length).toBe(count);
    found.forEach(p => expect(p.name).toBe(name));
  });

  test('should find product by category', async () => {
    const products = [];
    for (let i = 0; i < 10; i++) {
      products.push(await Product.create(ProductFactory.build()));
    }

    const category = products[0].category;
    const count = products.filter(p => p.category === category).length;

    const found = await Product.findByCategory(category);

    expect(found.length).toBe(count);
    found.forEach(p => expect(p.category).toBe(category));
  });

  test('should find product by availability', async () => {
    const products = [];
    for (let i = 0; i < 10; i++) {
      products.push(await Product.create(ProductFactory.build()));
    }

    const available = products[0].available;
    const count = products.filter(p => p.available === available).length;

    const found = await Product.findByAvailability(available);

    expect(found.length).toBe(count);
    found.forEach(p => expect(p.available).toBe(available));
  });

  
  
});