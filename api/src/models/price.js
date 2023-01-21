const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const Price = sequelize.define('Price', {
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
        taxId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Impuesto".'
                }
            },
            references: {
                model: 'taxes',
                key: 'id'
            }
        },
        basePrice: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Precio base".'
                }
            }
        },
        valid: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Vigente".'
                }
            }
        }
    }, {
        sequelize,
        tableName: 'prices',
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
                name: "taxId",
                using: "BTREE",
                fields: [
                    { name: "taxId" },
                ]
            },
        ]
    });

    Price.associate = function(models) {
        Price.hasMany(models.OrderDetail, { as: "orderDetails", foreignKey: "priceId"});
        Price.hasMany(models.SaleDetail, { as: "saleDetails", foreignKey: "priceId"});
        Price.belongsTo(models.Product, { as: "product", foreignKey: "productId"});    
        Price.belongsTo(models.Tax, { as: "tax", foreignKey: "taxId"});
    }

    return Price;
};
