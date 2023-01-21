const db = require("../../models");
const Order = db.Order;
const Op = db.Sequelize.Op;

exports.create = (req, res) => {

    if (!req.body.workerId || !req.body.tableId) {

        res.status(400).send({
            message: "Faltan campos por rellenar."
        });

        return;
    }

    Order.create(req.body).then(data => {
        res.status(200).send(data);
    }).catch(err => {
        res.status(500).send({
            message: err.errors || "Algún error ha surgido al insertar el dato."
        });
    });
};

exports.findOneByTableId = (req, res) => {

    const tableId = req.params.tableId;

    Order.findOne({
        where: {
            tableId: tableId,
            saleId: null
        }
    }).then(data => {
        if (data) {
            res.status(200).send(data);
        } else {
            res.status(404).send({
                message: `No se puede encontrar ningún elemento en la mesa con =${id}.`
            });
        }
    }).catch(err => {
        res.status(500).send({
            message: "Error recuperando el elemento con id=" + tableId
        });
    });
};

exports.update = (req, res) => {

    const id = req.params.id;

    Order.update(req.body, {
        where: { id: id }
    }).then(num => {
        if (num == 1) {
            res.status(200).send({
                message: "El elemento ha sido actualizado correctamente."
            });
        } else {
            res.status(404).send({
                message: `No se puede actualizar el elemento con la id=${id}. Tal vez no se ha encontrado el elemento o el cuerpo de la petición está vacío.`
            });
        }
    }).catch(err => {
        res.status(500).send({
            message: "Algún error ha surgido al actualizar la id=" + id
        });
    });
};

exports.delete = (req, res) => {

    const id = req.params.id;

    Order.destroy({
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