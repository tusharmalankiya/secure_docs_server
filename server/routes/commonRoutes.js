const express = require("express");
const router = express.Router();

const commonControllers = require("./../controllers/commonControllers");

// get routes
router.get("/get-secure-images", commonControllers.getSecureImages);


// router.get("/test", );

module.exports = router;