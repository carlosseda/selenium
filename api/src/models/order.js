const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const Order = sequelize.define('Order', {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        },
        workerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Trabajador".'
                }
            },
            references: {
                model: 'workers',
                key: 'id'
            }
        },
        clientId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'clients',
                key: 'id'
            }
        },
        tableId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Mesa".'
                }
            },
            references: {
                model: 'tables',
                key: 'id'
            }
        },
        saleId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'sales',
                key: 'id'
            }
        }
    }, {
        sequelize,
        tableName: 'orders',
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
                name: "workerId",
                using: "BTREE",
                fields: [
                    { name: "workerId" },
                ]
            },
            {
                name: "clientId",
                using: "BTREE",
                fields: [
                    { name: "clientId" },
                ]
            },
            {
                name: "tableId",
                using: "BTREE",
                fields: [
                    { name: "tableId" },
                ]
            },
            {
                name: "saleId",
                using: "BTREE",
                fields: [
                    { name: "saleId" },
                ]
            }
        ]
    });

    Order.associate = function(models) {
        Order.hasMany(models.OrderDetail, { as: "orderDetails", foreignKey: "orderId"});
        Order.belongsTo(models.Client, { as: "client", foreignKey: "clientId"});
        Order.belongsTo(models.Table, { as: "table", foreignKey: "tableId"});
        Order.belongsTo(models.Table, { as: "sale", foreignKey: "saleId"});
        Order.belongsTo(models.Worker, { as: "worker", foreignKey: "workerId"});
    };

    return Order;
};
