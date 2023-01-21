const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const Tax = sequelize.define('Tax', {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        },
        type: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validator: {
                notNull: {
                    msg: 'Por favor, rellena el campo "Tipo".'
                }
            }
        },
        valid: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        }
    }, {
        sequelize,
        tableName: 'taxes',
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

    Tax.associate = function(models) {
        Tax.hasMany(models.Price, { as: "prices", foreignKey: "taxId"});
    };  

    return Tax;
};
