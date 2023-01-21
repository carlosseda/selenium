const db = require("../../models");
const SaleDetail = db.SaleDetail;
const Op = db.Sequelize.Op;

exports.create = (req, res) => {

    if (!req.body.saleId || !req.body.priceId) {

        res.status(400).send({
            message: "Faltan campos por rellenar."
        });

        return;
    }

    SaleDetail.create(req.body).then(data => {
        res.status(200).send(data);
    }).catch(err => {
        res.status(500).send({
            message: err.errors || "Algún error ha surgido al insertar el dato."
        });
    });
};

exports.findAllBySaleId = (req, res) => {

    const saleId = req.params.saleId;

    db.sequelize.query(
        'SELECT COUNT(sale_details.priceId) AS quantity, products.name, prices.basePrice, taxes.type AS taxType \
        FROM `sale_details` \
        INNER JOIN prices ON sale_details.priceId = prices.id \
        INNER JOIN products ON prices.productId = products.id \
        INNER JOIN taxes ON prices.taxId = taxes.id \
        WHERE sale_details.deletedAt IS NULL AND sale_details.saleId = :saleId \
        GROUP BY prices.id',
        {
            replacements: { saleId: saleId },
            type: db.Sequelize.QueryTypes.SELECT
        }
    ).then(data => {
        res.status(200).send(data);
    }).catch(err => {
        res.status(500).send({
            message: err.errors || "Algún error ha surgido al recuperar los datos."
        });
    });
};
