const Sequelize = require('sequelize');
const useBcrypt = require('sequelize-bcrypt');

module.exports = function(sequelize, DataTypes) {
    const Client = sequelize.define('Client', {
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
        surname: {
            type: DataTypes.STRING(255),
        },
        password: {
            type: DataTypes.STRING(255),
        },
        email: {
            type: DataTypes.STRING(255),
            unique: "email"
        },
        phone: {
            type: DataTypes.STRING(255),
            allowNull: false,
            unique: "phone",
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Teléfono".'
                }
            }
        },
        postalCode: {
            type: DataTypes.STRING(255),
        },
        location: {
            type: DataTypes.STRING(255),
        },
        address: {
            type: DataTypes.STRING(255),
        }
    }, {
        sequelize,
        tableName: 'clients',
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
                name: "phone",
                unique: true,
                using: "BTREE",
                fields: [
                    { name: "phone" },
                ]
            },
            {
                name: "email",
                unique: true,
                using: "BTREE",
                fields: [
                    { name: "email" },
                ]
            },
        ]
    });

    useBcrypt(Client);

    Client.associate = function(models) {
        Client.hasMany(models.Order, { as: "orders", foreignKey: "clientId"});
        Client.hasMany(models.Sale, { as: "sales", foreignKey: "clientId"});
    };

    return Client;
};
