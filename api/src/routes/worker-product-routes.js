module.exports = app => {

    const router = require("express").Router();
    const authJwt  = require("../middlewares/auth-jwt.js");
    const controller = require("../controllers/worker/product-controller.js");

    app.use(function(req, res, next) {
        res.header(
          "Access-Control-Allow-Headers",
          "Authorization, Origin, Content-Type, Accept"
        );
        next();
    });
  
    router.get("/:categoryId", [authJwt.verifyWorkerToken], controller.findAllByCategoryId);  
  
    app.use('/api/worker/products', router);
};
