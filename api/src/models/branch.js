const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const Branch = sequelize.define('Branch', {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        },
        businessId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'businesses',
                key: 'id'
            }
        },
        tradeName: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Nombre comercial".'
                }
            }
        },
        postalCode: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Código postal".'
                }
            }
        },
        address: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Dirección".'
                }
            } 
        },
        location: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Localidad".'
                }
            }
        },
        phone: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Teléfono".'
                }
            }
        },
        email: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Email".'
                }
            }
        },
        web: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Web".'
                }
            }
        }
    }, {
        sequelize,
        tableName: 'branches',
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
                name: "businessId",
                using: "BTREE",
                fields: [
                    { name: "businessId" },
                ]
            },
        ]
    });

    Branch.associate = function(models) {
        Branch.hasMany(models.Ubication, { as: "ubications", foreignKey: "branchId"});
        Branch.hasMany(models.Worker, { as: "workers", foreignKey: "branchId"});
        Branch.belongsTo(models.Business, { as: "business", foreignKey: "businessId"});
    };

    return Branch;
};
