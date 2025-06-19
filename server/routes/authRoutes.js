const express = require("express");
const router = express.Router();

const authControllers = require("./../controllers/authControllers");

// post routes
router.post("/signup", authControllers.signup_user);
router.post("/login", authControllers.login_user);


router.get("/ping", (req, res)=>{
    res.status(200).json({message:"pingged"});
})

module.exports = router;