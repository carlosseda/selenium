const jwt = require("jsonwebtoken");
const config = require("../config/auth-config");
const db = require("../models");

verifyUserToken = (req, res, next) => {

    if (!req.headers.authorization) {
        return res.status(403).send({
            message: "No se ha entregado el token."
        });
    }

    let token = req.headers.authorization.split(' ')[1];

    jwt.verify(token, config.user.secret, (err, decoded) => {

        if (err) {
            return res.status(401).send({
                message: "No tiene permiso."
            });
        }

        req.userId = decoded.id;
        next();
    });
};

verifyWorkerToken = (req, res, next) => {

    let token = req.headers["x-access-token"];

    if (!token) {
        return res.status(403).send({
            message: "No se ha entregado el token."
        });
    }

    jwt.verify(token, config.worker.secret, (err, decoded) => {

        if (err) {
            return res.status(401).send({
                message: "No tiene permiso."
            });
        }

        req.userId = decoded.id;
        next();
    });
};

const authJwt = {
    verifyUserToken: verifyUserToken,
    verifyWorkerToken: verifyWorkerToken
};

module.exports = authJwt;