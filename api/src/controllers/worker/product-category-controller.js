const db = require("../../models");
const ProductCategory = db.ProductCategory;
const Op = db.Sequelize.Op;

exports.findAll = (req, res) => {

    var condition = {};

    ProductCategory.findAll({ where: condition }).then(data => {
        res.status(200).send(data);
    }).catch(err => {
        res.status(500).send({
            message: err.errors || "Algún error ha surgido al recuperar los datos."
        });
    });
};
