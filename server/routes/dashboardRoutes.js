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
const uploadDir = path.join(__dirname, '../assets/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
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

// post routes: POST /api/dashboard
router.post('/create-album', verifyToken, upload.array('files'),checkForAlbum, dashboardControllers.createAlbum);
router.post('/upload', verifyToken, upload.array('files'), dashboardControllers.uploadDocuments);

// delete routes
router.delete('/delete-album', verifyToken, dashboardControllers.deleteAlbum);

router.get("/ping", (req, res) => {
    res.status(200).json({ message: "dashboard pingged" });
});

module.exports = router;