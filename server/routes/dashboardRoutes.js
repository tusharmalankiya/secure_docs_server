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

// post routes: POST /api/dashboard
router.post('/create-album', verifyToken, uploadMultipleFiles('files'), checkForAlbum, dashboardControllers.createAlbum);

// update routes
router.put('/upload-documents', verifyToken, uploadMultipleFiles('files'), dashboardControllers.uploadDocuments);
router.put('/update-album-name', verifyToken, dashboardControllers.updateAlbumName);

// delete routes
router.delete('/delete-album', verifyToken, dashboardControllers.deleteAlbum);
router.delete('/delete-album-doc', verifyToken, dashboardControllers.deleteAlbumDoc);

module.exports = router;