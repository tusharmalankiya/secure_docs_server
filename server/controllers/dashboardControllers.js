const convertFiles = require("./../services/convertDocuments");
const Document = require("./../models/Document");
const crypto = require('crypto');
const fs = require('fs');

// controller function for getting the dashboard page
module.exports.getDashboardPage = (req, res) => {
    res.status(200).json({ message: "Welcome to Dashboard Page" });
};

module.exports.createAlbum = async (req, res) => {
    const userId = req.userId;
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

    try {
        const albums = await Document.find({ owner: userId }).select('albumName secureLink filesInfo createdAt').sort({ createdAt: -1 });
        if (!albums || albums.length === 0) {
            return res.status(404).json({ message: 'No albums found' });
        }
        return res.status(200).json(albums);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
}

module.exports.getAlbumData = async (req, res) => {
    const secureLink = req.params.secureLink;
    try {
        const album = await Document.findOne({ secureLink: secureLink }).select('albumName filesInfo createdAt');
        if (!album) {
            return res.status(404).json({ message: 'Album not found' });
        }
        return res.status(200).json(album);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};

module.exports.updateAlbumName = async (req, res) => {
    const secureLink = req.body.secureLink;
    const newAlbumName = req.body.albumName;
    try {
        const album = await Document.findOneAndUpdate(
            { secureLink: secureLink },
            { albumName: newAlbumName },
            { new: true });
        if (!album) {
            return res.status(404).json({ message: 'Album not found' });
        }
        console.log("Album name updated successfully:", album);
        return res.status(200).json({ message: 'Album name updated successfully', albumName: album.albumName });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
}

module.exports.deleteAlbumDoc = async (req, res) => {
    const secureLink = req.body.secureLink;
    const DocName = req.body.docName;

    try {
        // delete the album from the database
        const doc = await Document.findOne({ secureLink: secureLink });
        if (!doc) {
            return res.status(404).json({ message: 'Album not found' });
        }
        // delete files from the server
        const albumPath = `./assets/converted/${secureLink}/${DocName}`;
        deleteFolder(albumPath);

        doc.filesInfo = doc.filesInfo.filter(docFile => docFile !== DocName);
        await doc.save();

        console.log("Album Doc deleted successfully:", doc);
        return res.status(200).json({ message: 'Album Doc deleted successfully', doc: doc });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
}


module.exports.deleteAlbum = async (req, res) => {
    const secureLink = req.body.secureLink;

    try {
        // delete the files from the server
        const albumPath = `./assets/converted/${secureLink}`;
        deleteFolder(albumPath);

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
    const secureLink = req.body.secureLink;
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
            convertFiles(element.storedName, secureLink);
        });

        const folderNames = filesInfo.map(file => file.storedName);
        // save to the database
        const doc = await Document.findOne({ secureLink });
        if (!doc) {
            return res.status(404).json({message: "File does not found"});
        } 
        // If document exists, update it
            doc.filesInfo.push(...folderNames);
            await doc.save();

        console.log("Files uploaded successfully:", doc);

        return res.status(200).json({
            message: 'Files uploaded successfully',
            secureLink: secureLink,
            files: filesInfo
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};


const deleteFolder = (path) => {
    if (fs.existsSync(path)) {
        fs.rmdirSync(path, { recursive: true });
        console.log(`Album folder deleted: ${path}`);
    }
    else {
        console.log(`Album folder not found: ${path}`);
    }
}