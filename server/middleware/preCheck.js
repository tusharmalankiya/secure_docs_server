const Document = require('../models/Document');
const fs = require('fs');

module.exports.checkForAlbum = async (req, res, next) => {
    console.log("into checkForAlbum middleware");
    const userId = req.userId;
    const albumName = req.body.albumName;
    const files = req.files;

    if (!albumName) {
        deleteUploadedFiles(files);
        return res.status(400).json({ message: 'Album name is required' });
    }

    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: 'No files uploaded' });
    }
    try {
        // save to the database
        const doc = await Document.findOne({ albumName: albumName, owner: userId });
        if (doc) {
            deleteUploadedFiles(files);
            return res.status(409).json({
                message: 'Album already exists'
            });
        }
        next();
    } catch (err) {
        deleteUploadedFiles(files);
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
}

const deleteUploadedFiles = (files) => {
  for (const file of files) {
    fs.unlink(file.path, (err) => {
      if (err) console.error("Failed to delete file:", file.path, err);
    });
  }
};
