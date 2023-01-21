module.exports = app => {

  const router = require("express").Router();
  const authJwt = require("../middlewares/auth-jwt.js");
  const controller = require("../controllers/worker/sale-detail-controller.js");

  app.use(function (req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "Authorization, Origin, Content-Type, Accept"
    );
    next();
  });

  router.post("/", [authJwt.verifyWorkerToken], controller.create);
  router.get("/:saleId", [authJwt.verifyWorkerToken], controller.findAllBySaleId);

  app.use('/api/worker/sale-details', router);
};
