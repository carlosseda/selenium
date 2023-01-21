const db = require("../../models");
const Product = db.Product;
const Op = db.Sequelize.Op;

exports.findAllByCategoryId= (req, res) => {

    let whereStatement = {};

    whereStatement.categoryId = {[Op.like]: `${req.params.categoryId}`};
    whereStatement.visible = {[Op.like]: true};

    let condition = {[Op.and]: [whereStatement]};

    Product.findAll({ where: condition }).then(data => {
        res.status(200).send(data);
    }).catch(err => {
        res.status(500).send({
            message: err.errors || "Algún error ha surgido al recuperar los datos."
        });
    });
};
