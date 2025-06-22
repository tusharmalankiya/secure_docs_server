const path = require('path');
const fs = require('fs');

module.exports.getSecureImages = async (req, res) => {
    // const secureLink = "df85d6b98f632ce2870d843b";
    const secureLink = req.query.docId;
    const fs = require("fs");
    const path = require("path");
    const Document = require("./../models/Document");
    const doc = await Document.findOne({ secureLink: secureLink }).select('filesInfo albumName');
    if (!doc) {
        return res.status(404).json({ message: "Document not found" });
    }
    const result = {};
    console.log(doc);

    for (const folder of doc.filesInfo) {
        const folderPath = path.join(__dirname, `../assets/converted/${secureLink}/${folder}`);
        if(!fs.existsSync(folderPath)){
            console.log("no path exists hence skipping...");
            continue;
        }
        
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
    // console.log("result", result);
    res.json(result);
    // res.status(200).json({message:"test route"});
}