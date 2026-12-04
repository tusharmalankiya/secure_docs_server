// routes for the dashboard
const express = require("express");
const router = express.Router();   


// middlewares
const verifyToken = require('./../middleware/auth');
const {checkForAlbum} = require('./../middleware/preCheck');
const uploadMultipleFiles = require("./../middleware/multer");

const dashboardControllers = require("./../controllers/dashboardControllers");

// get routes
router.get("/", dashboardControllers.getDashboardPage);
router.get("/get-albums", verifyToken, dashboardControllers.getAlbums);
router.get("/get-album-data/:secureLink", verifyToken, dashboardControllers.getAlbumData);
router.get("/get-converted-doc/:secureLink/:docName", verifyToken, dashboardControllers.getConvertedDoc);
router.get("/get-inactive-accounts", verifyToken, dashboardControllers.getInactiveAccounts);
router.post('/activate-account', verifyToken, dashboardControllers.activateAccount);
router.post('/delete-account', verifyToken, dashboardControllers.deleteAccount);
router.get('/get-account-status', verifyToken(true), dashboardControllers.getAccountStatus);

// post routes: POST /api/dashboard
router.post('/create-album', verifyToken, uploadMultipleFiles('files'), checkForAlbum, dashboardControllers.createAlbum);

// update routes
router.put('/upload-documents', verifyToken, uploadMultipleFiles('files'), dashboardControllers.uploadDocuments);
router.put('/update-album-name', verifyToken, dashboardControllers.updateAlbumName);
router.put('/update-docs-order', verifyToken, dashboardControllers.updateDocsOrder);
router.put('/update-active-status', verifyToken, dashboardControllers.updateActiveStatus);

// delete routes
router.delete('/delete-album', verifyToken, dashboardControllers.deleteAlbum);
router.delete('/delete-album-doc', verifyToken, dashboardControllers.deleteAlbumDoc);


//dev
// router.get("/updatemany", dashboardControllers.updatemany);

module.exports = router;