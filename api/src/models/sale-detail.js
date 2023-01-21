const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
    const SaleDetail = sequelize.define('SaleDetail', {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        },
        saleId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'sales',
                key: 'id'
            }
        },
        priceId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'prices',
                key: 'id'
            }
        }
    }, {
        sequelize,
        tableName: 'sale_details',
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
                name: "saleId",
                using: "BTREE",
                fields: [
                    { name: "saleId" },
                ]
            },
            {
                name: "priceId",
                using: "BTREE",
                fields: [
                    { name: "priceId" },
                ]
            },
        ]
    });

    SaleDetail.associate = function(models) {
        SaleDetail.belongsTo(models.Price, { as: "price", foreignKey: "priceId"});
        SaleDetail.belongsTo(models.Sale, { as: "sale", foreignKey: "saleId"});
    };

    return SaleDetail;
};
