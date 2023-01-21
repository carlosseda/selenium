const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const Distributor = sequelize.define('Distributor', {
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
        address: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Dirección".'
                }
            }
        },
        phone: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Teléfono".'
                }   
            }
        }
    }, {
        sequelize,
        tableName: 'distributors',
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

    Distributor.associate = function(models) {
        Distributor.hasMany(models.ProductDistributor, { as: "productDistributors", foreignKey: "distributorId"});
        Distributor.hasMany(models.Recipe, { as: "recipes", foreignKey: "productDistributorId"});
    };

    return Distributor;
};
