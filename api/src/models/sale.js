const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const Sale = sequelize.define('Sale', {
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
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Cliente".'
                }
            },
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
        paymentMethodId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Método de pago".'
                }
            },
            references: {
                model: 'payment_method',
                key: 'id'
            }
        },
        ticketNumber: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        totalBasePrice: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false
        },
        totalTaxPrice: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false
        },
        totalPrice: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false
        },
        dateEmitted: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        hourEmitted: {
            type: DataTypes.TIME,
            allowNull: false
        },
        serviceDuration: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        sequelize,
        tableName: 'sales',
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
                name: "paymentMethodId",
                using: "BTREE",
                fields: [
                    { name: "paymentMethodId" },
                ]
            },
        ]
    });

    Sale.associate = function(models) {
        Sale.belongsTo(models.Client, { as: "client", foreignKey: "clientId"});
        Sale.belongsTo(models.PaymentMethod, { as: "paymentMethod", foreignKey: "paymentMethodId"});
        Sale.hasMany(models.SaleDetail, { as: "saleDetails", foreignKey: "saleId"});
        Sale.belongsTo(models.Table, { as: "table", foreignKey: "tableId"});
        Sale.belongsTo(models.Worker, { as: "worker", foreignKey: "workerId"});
    };

    return Sale;
};
