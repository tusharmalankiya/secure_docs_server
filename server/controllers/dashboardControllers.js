const convertFiles = require("./../services/convertDocuments");
const Document = require("./../models/Document");
const crypto = require('crypto');
// const fs = require('fs');
const path = require('path');
const File = require("../models/File");
const User = require("../models/User");
// const { readdirSync } = require("fs");
// const fsp = require('fs').promises;
const jwt = require('jsonwebtoken');



module.exports.getInactiveAccounts = async (req, res) => {
    const role = req.role;
    try {
        if (role !== 'admin') {
            return res.status(401).json({ message: "access denied" });
        }
        const users = await User.find({ role: 'user', active: false }).select('username');

        if (!users || users.length === 0) {
            return res.status(404).json({ message: 'no users found' });
        }
        return res.status(200).json(users);

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Server error' });

    }
}

module.exports.getAccountStatus = async (req, res) => {
    const userId = req.userId;
    if (userId) {
        try {
            const user = await User.findById(userId);
            // console.log(user);
            if (!user) {
                return res.status(404).json({ message: 'user not found' });
            }

            if(user.active){
                const token = jwt.sign({ userId: user._id, role: user.role, access: user.active }, process.env.JWT_SECRET, { expiresIn: '7d' });
                return res.status(200).json({token, access: user.active});
            }
            return res.status(200).json({ access: user.active });

        } catch (err) {
            console.log(err);
            return res.status(500).json({ message: 'Server error' });
        }
    } else {
        return res.status(404).json({ message: 'user not found' });
    }
}

module.exports.activateAccount = async (req, res) => {
    const username = req.body.username;
    console.log(req.body);
    try {
        if (req.role !== 'admin') {
            return res.status(401).json({ message: "access denied" });
        }
        const user = await User.findOneAndUpdate({ username: username }, { active: true });

        if (!user) {
            res.status(404).json({ message: `user ${username} not found` });
        }
        // console.log(`activating user ${username}`);
        return res.status(200).json({ message: `user ${username} activated` });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Server error' });
    }
}

module.exports.deleteAccount = async (req, res) => {
    const username = req.body.username;
    console.log(req.body);
    try {
        if (req.role !== 'admin') {
            return res.status(401).json({ message: "access denied" });
        }
        const user = await User.findOneAndDelete({ username: username });

        if (!user) {
            res.status(404).json({ message: `user ${username} not found` });
        }
        console.log(`user ${username} deleted`);
        return res.status(200).json({ message: `user ${username} deleted` });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Server error' });
    }
}

// controller function for getting the dashboard page
module.exports.getDashboardPage = (req, res) => {
    res.status(200).json({ message: "Welcome to Dashboard Page" });
};

// module.exports.updatemany = async (req, res) => {
//   try {
//     result = await Document.updateMany(
//       { status: { $exists: false } }, // Only if it doesn't already exist
//       { $set: { active: false } }   // Set default or desired value
//     );
//     res.status(200).json({ message: 'Documents updated' });
//   } catch (err) {
//     console.error('Login error:', err.message);
//     res.status(500).json({ message: 'Server error' });
//   }
// }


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

        filesInfo.forEach(async (element) => {
            await convertFiles(element.storedName, secureLink);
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
        const albums = await Document.find({ owner: userId }).select('albumName secureLink filesInfo active createdAt').sort({ createdAt: -1 });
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
        // const albumPath = `./assets/converted/${secureLink}/${DocName}`;
        // deleteFolder(albumPath);

        doc.filesInfo = doc.filesInfo.filter(docFile => docFile !== DocName);
        await doc.save();

        // delete file from the database
        const FilesDoc = await File.deleteMany({ secureLink: secureLink, fileName: DocName });
        // console.log(FilesDoc);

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
        // const albumPath = `./assets/converted/${secureLink}`;
        // deleteFolder(albumPath);

        // delete the album from the database
        const doc = await Document.findOneAndDelete({ secureLink: secureLink });
        if (!doc) {
            return res.status(200).json({ message: 'Album not found' });
        }
        console.log("Album deleted successfully:", doc);

        //delete files from the database
        const filesDoc = await File.deleteMany({ secureLink: secureLink });
        if (!filesDoc) {
            console.log(`files for lik ${secureLink} not found`);
        }
        console.log(`files deleted for the link ${secureLink}`);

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

        filesInfo.forEach(async (element) => {
            await convertFiles(element.storedName, secureLink);
        });

        const folderNames = filesInfo.map(file => file.storedName);
        // save to the database
        const doc = await Document.findOne({ secureLink });
        if (!doc) {
            return res.status(404).json({ message: "File does not found" });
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

module.exports.updateDocsOrder = async (req, res) => {
    const { secureLink, newOrder } = req.body;

    try {
        const doc = await Document.findOne({ secureLink: secureLink });
        if (!doc) {
            return res.status(404).json({ message: 'Album not found' });
        }

        doc.filesInfo = newOrder;
        await doc.save();

        return res.status(200).json({ message: 'Documents order updated successfully' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};

module.exports.getConvertedDoc = async (req, res) => {
    const { secureLink, docName } = req.params;
    // const docPath = path.join(__dirname, `../assets/converted/${secureLink}/${docName}`);

    try {
        // const files = await fsp.readdir(docPath);
        // const imageFiles = files.filter(file => file.endsWith('.jpg') || file.endsWith('.jpeg') || file.endsWith('.png') || file.endsWith('.webp') || file.endsWith('.tiff'))
        //     .sort((a, b) => {
        //         const pageNumA = parseInt(a.match(/page-(\d+)\.jpg/)?.[1] || 0);
        //         const pageNumB = parseInt(b.match(/page-(\d+)\.jpg/)?.[1] || 0);
        //         return pageNumA - pageNumB;
        //     });

        // if (imageFiles.length === 0) {
        //     return res.status(404).json({ message: 'No preview available for this document.' });
        // }

        const imageFiles = await File.find({ secureLink: secureLink, fileName: docName }).sort({ pageNumber: 1 });

        const imageDataPromises = imageFiles.map(async (file) => {
            // const filePath = path.join(docPath, file);
            // const imageBuffer = await fsp.readFile(filePath);
            const mimeType = `image/${path.extname(file.fileName).substring(1)}`; // e.g., image/jpeg
            return `data:${mimeType};base64,${file.fileData.toString('base64')}`;
        });

        const imageData = await Promise.all(imageDataPromises);

        return res.status(200).json({ imageData });

    } catch (err) {
        console.error("Error fetching converted document:", err);
        if (err.code === 'ENOENT') {
            return res.status(404).json({ message: 'Document not found or not converted.' });
        }
        return res.status(500).json({ message: 'Server error while fetching document preview.' });
    }
};


// Update active status of an album
module.exports.updateActiveStatus = async (req, res) => {
    const { secureLink, active } = req.body;

    if (typeof secureLink !== "string" || typeof active !== "boolean") {
        return res.status(400).json({ message: "Invalid input" });
    }

    try {
        const updatedAlbum = await Document.findOneAndUpdate(
            { secureLink },
            { active },
            { new: true } // Return updated document
        );

        if (!updatedAlbum) {
            return res.status(404).json({ message: "Album not found" });
        }

        return res.status(200).json({
            message: "Album status updated successfully",
            active: updatedAlbum.active,
        });
    } catch (err) {
        console.error("Error toggling album status:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// const deleteFolder = (path) => {
//     if (fs.existsSync(path)) {
//         fs.rmSync(path, { recursive: true });
//         console.log(`Album folder deleted: ${path}`);
//     }
//     else {
//         console.log(`Album folder not found: ${path}`);
//     }
// }