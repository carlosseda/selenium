const jwt = require("jsonwebtoken");
const db = require("../../models");
const config = require("../../config/auth-config");
const User = db.User;

exports.signin = (req, res) => {

    User.findOne({
        where: {
            email: req.body.email
        }
    })
    .then(user => {

        if (!user) {

            return res.status(404).send({ message: "Usuario o contraseña incorrecta" });
        }

        if (!user.authenticate(req.body.password)) {

            return res.status(404).send({
                accessToken: null,
                message: "Usuario o contraseña incorrecta"
            });
        }

        let token = jwt.sign({ id: user.id }, config.user.secret, {
            expiresIn: 86400 
        });

        res.status(200).send({
            id: user.id,
            name: user.name,
            email: user.email,
            accessToken: token
        });
    })
    .catch(err => {
      res.status(500).send({ message: err.errors });
    });
};
