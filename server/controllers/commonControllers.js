// const fs = require('fs');
// const path = require('path');
const Document = require("./../models/Document");
const File = require('../models/File');

exports.getDocumentStructure = async (req, res) => {
  const { docId } = req.params;

  try {
    const doc = await Document.findOne({ secureLink: docId, active: true }).select('filesInfo');
    if (!doc) return res.status(404).json({ error: 'Document not found' });

    // const basePath = path.join(__dirname, `../assets/converted/${docId}`);
    const result = {};

    for (const folder of doc.filesInfo) {
      // const folderPath = path.join(basePath, folder);

      // if (fs.existsSync(folderPath)) {
      //   const files = fs.readdirSync(folderPath)
      //     .filter(f => f.match(/^page-\d+\.jpg$/i))  // only page-X.jpg
      //     .sort(); // optional

      //   result[folder] = files.length;
      // } else {
      //   result[folder] = 0;
      // }
      const filesCount = await File.countDocuments({fileName: folder, secureLink: docId});
      result[folder] = filesCount;
      // console.log(filesCount);
    }

    // console.log(result);

    res.json({ folders: result });
    
  } catch (err) {
    console.error('Error in getDocumentStructure:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getSinglePageImage = async (req, res) => {
  const { docId, folderName, pageNumber } = req.params;
  
  try {
    // const imagePath = path.join(
    //   __dirname,
    //   `../assets/converted/${docId}/${folderName}/page-${pageNumber}.jpg`
    // );

    // if (!fs.existsSync(imagePath)) {
    //   return res.status(404).json({ error: 'Page not found' });
    // }

    // const buffer = fs.readFileSync(imagePath);
    // const base64 = buffer.toString('base64');

    const file = await File.findOne({ secureLink: docId, fileName: folderName, pageNumber: pageNumber }).select('fileData');

    const base64 = file.fileData.toString('base64');
    // console.log("data fetched from database");

    return res.json({ base64 }); // Frontend will do: new Image().src = `data:image/jpeg;base64,...`
  } catch (err) {
    console.error(`Error loading page ${pageNumber}:`, err);
    res.status(500).json({ error: 'Server error' });
  }
};

// module.exports.getSecureImages = async (req, res) => {
//     // const secureLink = "df85d6b98f632ce2870d843b";
//     const secureLink = req.query.docId;
//     const doc = await Document.findOne({ secureLink: secureLink }).select('filesInfo albumName');
//     if (!doc) {
//         return res.status(404).json({ message: "Document not found" });
//     }
//     const result = {};
//     console.log(doc);

//     for (const folder of doc.filesInfo) {
//         const folderPath = path.join(__dirname, `../assets/converted/${secureLink}/${folder}`);
//         if(!fs.existsSync(folderPath)){
//             console.log("no path exists hence skipping...");
//             continue;
//         }
        
//         const files = fs.readdirSync(folderPath)
//             .filter(file => file.endsWith('.jpg'))
//             .sort(); // Optional: sort by name like file1, file2

//         const images = files.map(file => {
//             const filePath = path.join(folderPath, file);
//             const fileData = fs.readFileSync(filePath);
//             return fileData.toString('base64');
//         });

//         result[folder] = images;
//     }
//     // console.log("result", result);
//     res.json(result);
//     // res.status(200).json({message:"test route"});
// }
