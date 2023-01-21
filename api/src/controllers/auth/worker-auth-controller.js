const jwt = require("jsonwebtoken");
const db = require("../../models");
const config = require("../../config/auth-config");
const Worker = db.Worker;

exports.signin = (req, res) => {

    Worker.findOne({
        where: {
            email: req.body.email
        }
    })
    .then(worker => {

        if (!worker) {
            return res.status(404).send({ message: "Usuario o contraseña incorrecta" });
        }

        if (!worker.authenticate(req.body.password)) {
            return res.status(404).send({
                accessToken: null,
                message: "Usuario o contraseña incorrecta"
            });
        }

        let token = jwt.sign({ id: worker.id }, config.worker.secret, {
            expiresIn: 86400 
        });

        res.status(200).send({
            id: worker.id,
            name: worker.name,
            surname: worker.surname,
            email: worker.email,
            accessToken: token
        });
    })
    .catch(err => {
      res.status(500).send({ message: err.errors });
    });
};
