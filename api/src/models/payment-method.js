const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const PaymentMethod = sequelize.define('PaymentMethod', {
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
        valid: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Válido".'
                }
            }
        }
    }, {
        sequelize,
        tableName: 'payment_methods',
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
        ]
    });

    PaymentMethod.associate = function(models) {
        PaymentMethod.hasMany(models.Sale, { as: "sales", foreignKey: "paymentMethodId"});
    };

    return PaymentMethod;
};
