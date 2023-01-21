module.exports = app => {

    const router = require("express").Router();
    const authJwt  = require("../middlewares/auth-jwt.js");
    const controller = require("../controllers/worker/order-controller.js");

    app.use(function(req, res, next) {
        res.header(
          "Access-Control-Allow-Headers",
          "Authorization, Origin, Content-Type, Accept"
        );
        next();
    });
  
    router.post("/", [authJwt.verifyWorkerToken], controller.create);
    router.get("/:tableId", [authJwt.verifyWorkerToken], controller.findOneByTableId);
    router.put("/:id", [authJwt.verifyWorkerToken], controller.update);  
    router.delete("/:id", [authJwt.verifyWorkerToken], controller.delete);
  
    app.use('/api/worker/orders', router);
};
