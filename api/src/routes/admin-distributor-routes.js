module.exports = app => {

    const router = require("express").Router();
    const authJwt  = require("../middlewares/auth-jwt.js");
    const controllers = require("../controllers/admin/distributor-controller.js");

    app.use(function(req, res, next) {
        res.header(
          "Access-Control-Allow-Headers",
          "Authorization, Origin, Content-Type, Accept"
        );
        next();
    });
  
    router.post("/", [authJwt.verifyUserToken], controllers.create);
    router.get("/", [authJwt.verifyUserToken], controllers.findAll);  
    router.get("/:id", [authJwt.verifyUserToken], controllers.findOne);  
    router.put("/:id", [authJwt.verifyUserToken], controllers.update);  
    router.delete("/:id", [authJwt.verifyUserToken], controllers.delete);
  
    app.use('/api/admin/distributors', router);
};
  