const express = require("express");
const router = express.Router();

const commonControllers = require("./../controllers/commonControllers");

// get routes
router.get("/get-secure-images", commonControllers.getSecureImages);


// router.get("/test", );


router.get("/ping", (req, res) => {
    res.status(200).json({ message: "pingged" });
})

module.exports = router;