const db = require("../../models");
const Product = db.Product;
const Op = db.Sequelize.Op;
const priceService = require("../../services/price-service");

exports.create = (req, res) => {

    Product.create(req.body).then(data => {

        priceService.create(data.id, req.body.taxId, req.body.basePrice).then( response => {
            
            const result = {...data.dataValues, ...response.dataValues};

            res.status(200).send(result);

        }).catch(err => {
            res.status(500).send({
                message: err.errors || "Algún error ha surgido al insertar el dato."
            });
        });

    }).catch(err => {
        res.status(500).send({
            message: err.errors || "Algún error ha surgido al insertar el dato."
        });
    });
};

exports.findAll = (req, res) => {

    let whereStatement = {};

    if(req.query.categoryId)
        whereStatement.categoryId = {[Op.substring]: req.query.categoryId};
        
    if(req.query.visible)
        whereStatement.visible = {[Op.substring]: req.query.visible};

    let condition = Object.keys(whereStatement).length > 0 ? {[Op.and]: [whereStatement]} : {};

    Product.findAll({ where: condition }).then(data => {
        res.status(200).send(data);
    }).catch(err => {
        res.status(500).send({
            message: err.errors || "Algún error ha surgido al recuperar los datos."
        });
    });
};

exports.findOne = (req, res) => {

    const id = req.params.id;

    Product.findByPk(id).then(data => {

        if (data) {
            res.status(200).send(data);
        } else {
            res.status(404).send({
                message: `No se puede encontrar el elemento con la id=${id}.`
            });
        }

    }).catch(err => {
        res.status(500).send({
            message: "Algún error ha surgido al recuperar la id=" + id
        });
    });
};

exports.update = (req, res) => {

    const id = req.params.id;

    Product.update(req.body, {
        where: { id: id }
    }).then(num => {

        if (num == 1) {

            priceService.update(id, req.body.taxId, req.body.basePrice).then( response => {
            
                res.status(200).send({
                    message: "El elemento ha sido actualizado correctamente."
                });
    
            }).catch(err => {
                res.status(500).send({
                    message: err.errors || "Algún error ha surgido al insertar el dato."
                });
            });
        } else {
            res.status(404).send({
                message: `No se puede actualizar el elemento con la id=${id}. Tal vez no se ha encontrado el elemento o el cuerpo de la petición está vacío.`
            });
        }
    }).catch(err => {
        res.status(500).send({
            message: "Algún error ha surgido al actualiazar la id=" + id
        });
    });
};

exports.delete = (req, res) => {

    const id = req.params.id;

    Product.destroy({
        where: { id: id }
    }).then(num => {
        if (num == 1) {
            priceService.delete(id).then( response => {
                res.status(200).send({
                    message: "El elemento ha sido borrado correctamente"
                });
            }).catch(err => {
                res.status(500).send({
                    message: err.errors || "Algún error ha surgido al insertar el dato."
                });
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