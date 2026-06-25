const { faker } = require('@faker-js/faker');
const { Category } = require('../src/models/product');

class ProductFactory {
  static build() {
    return {
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      price: parseFloat(faker.commerce.price()),
      available: faker.datatype.boolean(),
      category: faker.helpers.arrayElement([
        Category.UNKNOWN,
        Category.CLOTHS,
        Category.FOOD,
        Category.HOUSEWARES,
        Category.AUTOMOTIVE,
        Category.TOOLS
      ])
    };
  }

  static buildList(count = 5) {
    return Array.from({ length: count }, () => this.build());
  }
}

module.exports = { ProductFactory };