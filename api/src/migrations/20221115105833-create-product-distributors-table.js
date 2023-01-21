'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {

  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('product_distributors', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      distributorId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'distributors',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      date: {
        allowNull: false,
        type: Sequelize.DATEONLY
      },
      category: {
        allowNull: false,
        type: Sequelize.STRING
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING
      },
      weight: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
      weightUnit: {
        allowNull: false,
        type: Sequelize.STRING
      },
      price: {
        allowNull: false,
        type: Sequelize.DECIMAL(10,2)
      },
      offer: {
        type: Sequelize.BOOLEAN
      },
      offerType: {
        type: Sequelize.STRING
      },
      offerAfiliate: {
        type: Sequelize.BOOLEAN
      },
      weightStandard: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
      priceStandard: {
        allowNull: false,
        type: Sequelize.DECIMAL(10,2)
      },
      priceStandardCalculated: {
        allowNull: false,
        type: Sequelize.DECIMAL(10,2)
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      deletedAt: {
        type: Sequelize.DATE
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('product_distributors');
  }
};