const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const Table = sequelize.define('Table', {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        },
        number: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Número de mesa".'
                }
            }
        },
        ubicationId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Ubicación".'
                }
            },
            references: {
                model: 'ubication',
                key: 'id'
            },
        },
        pax: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Personas".'
                }
            }
        },
        status: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        }
    }, {
        sequelize,
        tableName: 'tables',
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

    Table.associate = function(models) {
        Table.hasMany(models.Order, { as: "orders", foreignKey: "tableId"});
        Table.hasMany(models.Sale, { as: "sales", foreignKey: "tableId"});
    };

    return Table;
};
