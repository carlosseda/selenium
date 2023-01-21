module.exports = app => {

    const router = require("express").Router();
    const authJwt  = require("../middlewares/auth-jwt.js");
    const controller = require("../controllers/worker/sale-controller.js");

    app.use(function(req, res, next) {
        res.header(
          "Access-Control-Allow-Headers",
          "Authorization, Origin, Content-Type, Accept"
        );
        next();
    });
  
    router.post("/", [authJwt.verifyWorkerToken], controller.create);
    router.get("/:id", [authJwt.verifyWorkerToken], controller.findOne);
  
    app.use('/api/worker/sales', router);
};
