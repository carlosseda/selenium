const db = require("../../models");
const Table = db.Table;
const Op = db.Sequelize.Op;

exports.findAll= (req, res) => {

    let condition = {};

    Table.findAll({ where: condition }).then(data => {
        res.status(200).send(data);
    }).catch(err => {
        res.status(500).send({
            message: err.errors || "Algún error ha surgido al recuperar los datos."
        });
    });
};