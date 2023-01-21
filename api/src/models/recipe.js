const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const Recipe = sequelize.define('Recipe', {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        },
        productId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Producto".'
                }
            },
            references: {
                model: 'products',
                key: 'id'
            }
        },
        productDistributorId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Distribuidor".'
                }
            },
            references: {
                model: 'productDistributors',
                key: 'id'
            }
        },
        quantity: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Cantidad".'
                }
            }
        }
    }, {
        sequelize,
        tableName: 'recipes',
        timestamps: true,
        paranoid: true,
        indexes: [
            {
                name: "PRIMARY",
                unique: true,
                using: "BTREE",
                fields: [
                    { name: "id" },
                ]
            },
            {
                name: "productId",
                using: "BTREE",
                fields: [
                    { name: "productId" },
                ]
            },
            {
                name: "productDistributorId",
                using: "BTREE",
                fields: [
                    { name: "productDistributorId" },
                ]
            },
        ]
    });

    Recipe.associate = function(models) {
        Recipe.belongsTo(models.Product, { as: "product", foreignKey: "productId"});
        Recipe.belongsTo(models.ProductDistributor, { as: "productDistributors", foreignKey: "productDistributorId"});
    };

    return Recipe;
};
