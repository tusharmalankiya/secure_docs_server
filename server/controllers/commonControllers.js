const path = require('path');
const fs = require('fs');

// controller for getting the home page
module.exports.getSecureImages = async (req, res) => {
    const rootDir = path.join(__dirname, '../assets/converted');

    if (!fs.existsSync(rootDir)) {
        return res.status(404).send("Converted root folder not found");
    }

    const folders = fs.readdirSync(rootDir).filter(folder =>
        fs.statSync(path.join(rootDir, folder)).isDirectory()
    );

    const result = {};

    for (const folder of folders) {
        const folderPath = path.join(rootDir, folder);
        const files = fs.readdirSync(folderPath)
            .filter(file => file.endsWith('.jpg'))
            .sort(); // Optional: sort by name like file1, file2

        const images = files.map(file => {
            const filePath = path.join(folderPath, file);
            const fileData = fs.readFileSync(filePath);
            return fileData.toString('base64');
        });

        result[folder] = images;
    }

    res.json(result);
};