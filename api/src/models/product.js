const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const Product = sequelize.define('Product', {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Nombre".'
                }
            }
        },
        categoryId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Categoría".'
                }
            },
            references: {
                model: 'productCategory',
                key: 'id'
            }
        },
        visible: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        }
    }, {
        sequelize,
        tableName: 'products',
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
                name: "categoryId",
                using: "BTREE",
                fields: [
                    { name: "categoryId" },
                ]
            },
        ]
    });

    Product.associate = function(models) {
        Product.hasMany(models.Price, { as: "prices", foreignKey: "productId"});
        Product.belongsTo(models.ProductCategory, { as: "category", foreignKey: "categoryId"});
    };

    return Product;
};
