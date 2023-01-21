module.exports = app => {

  const router = require("express").Router();
  const authJwt = require("../middlewares/auth-jwt.js");
  const controller = require("../controllers/worker/order-detail-controller.js");

  app.use(function (req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "Authorization, Origin, Content-Type, Accept"
    );
    next();
  });

  router.post("/", [authJwt.verifyWorkerToken], controller.create);
  router.get("/:orderId", [authJwt.verifyWorkerToken], controller.findAllByOrderId);
  router.get("/totals/:orderId", [authJwt.verifyWorkerToken], controller.getTotals);
  router.delete("/:id", [authJwt.verifyWorkerToken], controller.delete);
  router.delete("/all/:orderId", [authJwt.verifyWorkerToken], controller.deleteAll);


  app.use('/api/worker/order-details', router);
};
