const express = require("express");
const router = express.Router();

const commonControllers = require("./../controllers/commonControllers");

// get routes
// router.get("/get-secure-images", commonControllers.getSecureImages);
router.get("/:docId/structure", commonControllers.getDocumentStructure);
router.get("/:docId/:folderName/page/:pageNumber", commonControllers.getSinglePageImage);

// router.get("/test", );

module.exports = router;