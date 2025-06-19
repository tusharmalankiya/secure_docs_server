const convertFiles = require("./../services/convertDocuments");

// controller function for getting the dashboard page
module.exports.getDashboardPage = (req, res) => {
    res.status(200).json({ message: "Welcome to Dashboard Page" });
};

module.exports.uploadDocuments = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'No files uploaded' });
        }

        const filesInfo = req.files.map(file => ({
            originalName: file.originalname,
            storedName: file.filename,
            path: file.path
        }));

        // You could store these in a DB using a model if needed
        // await UploadedFile.insertMany(filesInfo);
        filesInfo.forEach(element => {
            convertFiles(element.storedName, element.storedName);
        });

        res.status(200).json({
            message: 'Files uploaded successfully',
            files: filesInfo
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};