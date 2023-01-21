const db = require("../../models");
const OrderDetail = db.OrderDetail;
const Op = db.Sequelize.Op;

exports.create = (req, res) => {

    if (!req.body.orderId || !req.body.priceId) {

        res.status(400).send({
            message: "Faltan campos por rellenar."
        });

        return;
    }

    OrderDetail.create(req.body).then(data => {
        res.status(200).send(data);
    }).catch(err => {
        res.status(500).send({
            message: err.errors || "Algún error ha surgido al insertar el dato."
        });
    });
};

exports.findAllByOrderId = (req, res) => {

    const orderId = req.params.orderId;

    db.sequelize.query(
        'SELECT order_details.id AS id, products.name AS name, prices.basePrice AS basePrice, \
        product_categories.name AS productCategory \
        FROM order_details \
        INNER JOIN prices ON order_details.priceId = prices.id \
        INNER JOIN products ON prices.productId = products.id \
        INNER JOIN product_categories ON products.categoryId = product_categories.id \
        WHERE order_details.orderId = :orderId AND order_details.deletedAt IS NULL',
        {
            replacements: { orderId: orderId },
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

exports.getTotals = (req, res) => {

    const orderId = req.params.orderId;

    db.sequelize.query(
        'SELECT ROUND(SUM(basePrice),2) AS totalBasePrice, ROUND(SUM((basePrice * type)/100),2) AS totalTaxPrice, ROUND(SUM(basePrice + ((basePrice * type)/100)),2) AS totalPrice \
        FROM order_details \
        INNER JOIN prices ON priceId = prices.id \
        INNER JOIN taxes ON taxId = taxes.id \
        WHERE prices.valid = true AND taxes.valid = true \
        AND order_details.orderId = :orderId AND order_details.deletedAt IS NULL',
        {
            replacements: { orderId: orderId },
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

exports.delete = (req, res) => {

    const id = req.params.id;

    OrderDetail.destroy({
        where: { id: id }
    }).then(num => {
        if (num == 1) {
            res.status(200).send({
                message: "El elemento ha sido borrado correctamente"
            });
        } else {
            res.status(404).send({
                message: `No se puede borrar el elemento con la id=${id}. Tal vez no se ha encontrado el elemento.`
            });
        }
    }).catch(err => {
        res.status(500).send({
            message: "Algún error ha surgido al borrar la id=" + id
        });
    });
};

exports.deleteAll = (req, res) => {

    const orderId = req.params.orderId;

    OrderDetail.destroy({
        where: { orderId: orderId }
    }).then(num => {
        if (num > 0) {
            res.status(200).send({
                message: "Los elementos han sido borrados correctamente"
            });
        } else {
            res.status(404).send({
                message: `No se pueden borrar los elementos con la orderId=${orderId}. Tal vez no se ha encontrado el elemento.`
            });
        }
    }).catch(err => {
        res.status(500).send({
            message: "Algún error ha surgido al borrar la orderId=" + orderId
        });
    });
};