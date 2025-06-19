// routes for the dashboard
const express = require("express");
const router = express.Router();   
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const verifyToken = require('./../middleware/auth');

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

const upload = multer({ storage });

const dashboardControllers = require("./../controllers/dashboardControllers");

// get routes
router.get("/", dashboardControllers.getDashboardPage);

// post routes: POST /api/dashboard/upload
router.post('/upload', verifyToken, upload.array('files'), dashboardControllers.uploadDocuments);

router.get("/ping", (req, res) => {
    res.status(200).json({ message: "dashboard pingged" });
});

module.exports = router;