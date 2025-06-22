// routes for the dashboard
const express = require("express");
const router = express.Router();   
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// middlewares
const verifyToken = require('./../middleware/auth');
const {checkForAlbum} = require('./../middleware/preCheck');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, './../assets/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({ storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
 });

const dashboardControllers = require("./../controllers/dashboardControllers");

// get routes
router.get("/", dashboardControllers.getDashboardPage);
router.get("/get-albums", verifyToken, dashboardControllers.getAlbums);
router.get("/get-album-data/:secureLink", verifyToken, dashboardControllers.getAlbumData);

// post routes: POST /api/dashboard
router.post('/create-album', verifyToken, upload.array('files'),checkForAlbum, dashboardControllers.createAlbum);

// update routes
router.put('/upload-documents', verifyToken, upload.array('files'), dashboardControllers.uploadDocuments);
router.put('/update-album-name', verifyToken, dashboardControllers.updateAlbumName);

// delete routes
router.delete('/delete-album', verifyToken, dashboardControllers.deleteAlbum);
router.delete('/delete-album-doc', verifyToken, dashboardControllers.deleteAlbumDoc);

module.exports = router;