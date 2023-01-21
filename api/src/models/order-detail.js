const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const OrderDetail = sequelize.define('OrderDetail', {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        },
        orderId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Pedido".'
                }
            },
            references: {
                model: 'orders',
                key: 'id'
            }
        },
        priceId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Precio".'
                }
            },
            references: {
                model: 'prices',
                key: 'id'
            }
        }
    }, {
        sequelize,
        tableName: 'order_details',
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
                name: "orderId",
                using: "BTREE",
                fields: [
                    { name: "orderId" },
                ]
            },
            {
                name: "priceId",
                using: "BTREE",
                fields: [
                    { name: "priceId" },
                ]
            },
        ]
    });

    OrderDetail.associate = function(models) {
        OrderDetail.belongsTo(models.Order, { as: "order", foreignKey: "orderId"});
        OrderDetail.belongsTo(models.Price, { as: "price", foreignKey: "priceId"});
    };

    return OrderDetail;
};
