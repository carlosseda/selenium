const db = require("../models");
const Price = db.Price;
const Op = db.Sequelize.Op;

exports.create = (productId, taxId, basePrice) => {

    const price = {
        productId: productId,
        taxId:  taxId,
        basePrice: basePrice,
    };

    let response = Price.create(price).then(data => {
        
        return data;

    }).catch(err => {

        throw 'Algún error ha surgido al insertar el dato.';
    });

    return response;
};

exports.update = (productId, taxId, basePrice) => {

    let response = Price.findOne({
        where: {
          productId: productId
        }
    }).then(data => {

        if(data) {   
            Price.update({
                valid: false,
              }, {
                where: { productId: productId }
            })
        }
            
        const price = {
            productId: productId,
            taxId:  taxId,
            basePrice: basePrice,
        };
    
        Price.create(price).then(data => {
            return data;
        }).catch(err => {
            throw 'Algún error ha surgido al insertar el dato.';
        });
    });

    return response;
};

exports.delete = (productId) => {

    let response = Price.destroy({
        where: { productId: productId }
    }).then(num => {
        return 200;
    }).catch(err => {
        throw "Algún error ha surgido al borrar los precios=" + productId
    });

    return response;
};