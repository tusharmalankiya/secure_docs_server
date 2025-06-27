// middleware/multer.js
const multer = require('multer');
const path = require('path');
const fs = require("fs");
const crypto = require('crypto');


const maxFileSizeMB = Number(process.env.MAX_FILE_SIZE);
if (isNaN(maxFileSizeMB)) {
    throw new Error("Invalid MAX_FILE_SIZE environment variable");
}
const MAX_FILE_SIZE_BYTES = maxFileSizeMB * 1024 * 1024; // 50MB limit


// Ensure uploads directory exists
const uploadDir = path.join(__dirname, './../assets/uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const randomName = crypto.randomBytes(16).toString('hex');
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `${Date.now()}-${randomName}${ext}`)
    }
});

const upload = multer({
    storage,
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
});


// // Configure storage
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, 'uploads/'); // make sure this folder exists
//   },
//   filename: function (req, file, cb) {
//     const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
//     const ext = path.extname(file.originalname);
//     cb(null, file.fieldname + '-' + uniqueSuffix + ext);
//   }
// });

// Middleware wrapper for multiple files
const uploadMultipleFiles = (fieldName = 'files') => {
    return (req, res, next) => {
        upload.array(fieldName)(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                // console.log(err);
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(413).json({ error: `File size too large. Max ${maxFileSizeMB}MB per file.` });
                }
                // if (err.code === 'LIMIT_FILE_COUNT') {
                //     return res.status(400).json({ error: `Too many files. Max ${maxCount} allowed.` });
                // }
                return res.status(400).json({ error: err.message });
            } else if (err) {
                return res.status(500).json({ error: 'Unexpected upload error.' });
            }
            next();
        });
    };
};

module.exports = uploadMultipleFiles;
