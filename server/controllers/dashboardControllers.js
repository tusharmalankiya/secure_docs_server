const convertFiles = require("./../services/convertDocuments");
const Document = require("./../models/Document");
const crypto = require('crypto');
const fs = require('fs');

// controller function for getting the dashboard page
module.exports.getDashboardPage = (req, res) => {
    res.status(200).json({ message: "Welcome to Dashboard Page" });
};

module.exports.createAlbum = async (req, res) => {
    console.log("into createAlbum");
    const userId = req.userId;
    console.log("userId", userId);
    console.log("req.body", req.body);
    const albumName = req.body.albumName;

    try {
        const filesInfo = req.files.map(file => ({
            originalName: file.originalname,
            storedName: file.filename,
            path: file.path
        }));

        // Generate secure share token
        const secureLink = crypto.randomBytes(12).toString('hex');

        filesInfo.forEach(element => {
            convertFiles(element.storedName, secureLink);
        });
        
        
        const folderNames = filesInfo.map(file => file.storedName);
        // save to the database

        const doc = new Document({
            owner: userId,
            albumName,
            filesInfo: folderNames,
            secureLink,
        });
        await doc.save();

        console.log("Album created successfully:", doc);

        return res.status(200).json({
            message: 'Files uploaded successfully',
            albumName: albumName,
            secureLink: secureLink,
            files: filesInfo
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
}

module.exports.getAlbums = async (req, res) => {
    const userId = req.userId;
    console.log("userId", userId);

    try {
        const albums = await Document.find({ owner: userId }).select('albumName secureLink filesInfo createdAt').sort({ createdAt: -1 });
        if (!albums || albums.length === 0) {
            return res.status(404).json({ message: 'No albums found' });
        }
        // console.log("Albums found:", albums);
        return res.status(200).json(albums);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
}

module.exports.deleteAlbum = async (req, res) => {
    const secureLink = req.body.secureLink;
    console.log("secureLink", secureLink);

    try {
        // delete the files from the server
        const albumPath = `./assets/converted/${secureLink}`;
        if (fs.existsSync(albumPath)) {
            fs.rmdirSync(albumPath, { recursive: true });
            console.log(`Album folder deleted: ${albumPath}`);
        }
        else {
            console.log(`Album folder not found: ${albumPath}`);
        }

        // delete the album from the database
        const doc = await Document.findOneAndDelete({ secureLink: secureLink });
        if (!doc) {
            return res.status(200).json({ message: 'Album not found' });
        }
        console.log("Album deleted successfully:", doc);
        return res.status(200).json({ message: 'Album deleted successfully' });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
}

module.exports.uploadDocuments = async (req, res) => {
    const userId = req.userId;
    console.log("userId", userId);
    console.log("req.files", req.body);
    // const albumName = req.body.albumName;

    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'No files uploaded' });
        }

        const filesInfo = req.files.map(file => ({
            originalName: file.originalname,
            storedName: file.filename,
            path: file.path
        }));

        filesInfo.forEach(element => {
            convertFiles(element.storedName, element.storedName);
        });


        // Generate secure share token
        const secureLink = crypto.randomBytes(12).toString('hex');

        const folderNames = filesInfo.map(file => file.storedName);
        // save to the database
        const doc = await Document.findOne({ owner: userId });
        if (doc) {
            // If document already exists, update it
            doc.filesInfo.push(...folderNames);
            console.log('Incoming filesInfo:', folderNames);
            await doc.save();

        } else {
            const doc = new Document({
                owner: userId,
                filesInfo: folderNames,
                secureLink,
            });
            await doc.save();
        }

        console.log("Files uploaded successfully:", doc);

        res.status(200).json({
            message: 'Files uploaded successfully',
            secureLink: secureLink,
            files: filesInfo
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};