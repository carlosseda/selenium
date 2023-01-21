const Sequelize = require('sequelize');
const useBcrypt = require('sequelize-bcrypt');

module.exports = function(sequelize, DataTypes) {
    const Worker = sequelize.define('Worker', {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        },
        branchId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Sucursal".'
                }
            },
            references: {
                model: 'branches',
                key: 'id'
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
        surname: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Apellido".'
                }
            }
        },
        email: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Correo electrónico".'
                }
            },
            unique: "email"
        },
        password: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Contraseña".'
                }
            }
        },
        active: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        }
    }, {
        sequelize,
        defaultScope: {
            attributes: {exclude: ['password']}
        },
        tableName: 'workers',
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
                name: "email",
                unique: true,
                using: "BTREE",
                fields: [
                    { name: "email" },
                ]
            },
            {
                name: "branchId",
                using: "BTREE",
                fields: [
                    { name: "branchId" },
                ]
            },
        ]
    });

    useBcrypt(Worker);

    Worker.associate = function(models) {
        Worker.belongsTo(models.Branch, { as: "branches", foreignKey: "branchId"});
        Worker.hasMany(models.Order, { as: "orders", foreignKey: "workerId"});
        Worker.hasMany(models.Sale, { as: "sales", foreignKey: "workerId"});
    };

    return Worker;
};
