const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const ProductDistributor = sequelize.define('ProductDistributor', {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        },
        distributorId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Distribuidor".'
                }
            },
            references: {
                model: 'distributors',
                key: 'id'
            }
        },
        date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Fecha".'
                }
            }
        },
        category: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Categoría".'
                }
            }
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
        weight: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Peso".'
                }
            }
        },
        weightUnit: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Unidad de peso".'
                }
            }
        },
        price: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Precio".'
                }
            }
        },
        offer: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
        },
        offerType: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        offerAfiliate: {
            type: DataTypes.BOOLEAN,
            allowNull: true
        },
        weightStandard: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Peso estándar".'
                }
            }
        },
        priceStandard: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Precio estándar".'
                }
            }
        },
        priceStandardCalculated: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Precio estándar calculado".'
                }
            }
        }
    }, {
        sequelize,
        tableName: 'product_distributors',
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
                name: "distributorId",
                using: "BTREE",
                fields: [
                    { name: "distributorId" },
                ]
            },
        ]
    });

    ProductDistributor.associate = function(models) {
        ProductDistributor.belongsTo(models.Distributor, { as: "distributor", foreignKey: "distributorId"});
        ProductDistributor.hasMany(models.Recipe, { as: "recipes", foreignKey: "productId"});
    };

    return ProductDistributor;
};
