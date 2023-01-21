const db = require("../../models");
const tickets = require("../../utils/tickets.js");
const Sale = db.Sale;
const Op = db.Sequelize.Op;

exports.create = (req, res) => {

    if (!req.body.workerId || !req.body.tableId || !req.body.paymentMethodID || !req.body.totalBasePrice ||
        !req.body.totalTaxPrice || !req.body.totalPrice || !req.body.orderCreatedAt) {

        res.status(400).send({
            message: "Faltan campos por rellenar."
        });

        return;
    }
    
    Sale.findAll({
        limit: 1,
        order: [[ 'createdAt', 'DESC' ]]
    }).then(data => {

        Promise.all(data).then( entries => {

            return tickets.generateTicketNumber(entries[0], 'dateEmitted');
            
        }).then( ticketNumber => {

            const date = new Date();

            const sale = {
                workerId: req.body.workerId,
                clientId: req.body.clientId ? req.body.clientId : null,
                tableId: req.body.tableId,
                paymentMethodID: req.body.paymentMethodID,
                ticketNumber: ticketNumber,
                totalBasePrice: req.body.totalBasePrice,
                totalTaxPrice: req.body.totalTaxPrice,
                totalPrice: req.body.totalPrice,
                dateEmitted: date.getFullYear()+"-"+(date.getMonth()+1)+"-"+ date.getDate(),
                hourEmitted: date.getHours()+":"+date.getMinutes()+":"+date.getSeconds(),
                serviceDuration: Math.round(((date - Date.parse(req.body.orderCreatedAt)) / 1000) / 60), 
            };  
        
            Sale.create(sale).then(data => {
                res.status(200).send(data);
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
    });    
};

exports.findOne = (req, res) => {

    const id = req.params.id;

    Sale.findOne({
        where: {
            id: id,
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
