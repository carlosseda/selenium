const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const Ubication = sequelize.define('Ubication', {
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
        }
    }, {
        sequelize,
        tableName: 'ubications',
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
                name: "branchId",
                using: "BTREE",
                fields: [
                    { name: "branchId" },
                ]
            },
        ]
    });

    Ubication.associate = function(models) {
        Ubication.belongsTo(models.Branch, { as: "branch", foreignKey: "branchId"});
    };

    return Ubication;
};
