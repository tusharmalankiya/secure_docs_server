const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const { exec } = require('child_process');

const convertFiles = async (fileName, secureLink) => {
    const input = path.join(__dirname, `../assets/uploads/${fileName}`);
    const outputDir = path.join(__dirname, `../assets/converted/${secureLink}/${fileName}`);

    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const ext = path.extname(fileName).toLowerCase();

    if (ext === '.pdf') {
        const outputPrefix = path.join(outputDir, 'page');

        const command = `pdftoppm -jpeg -r 150 "${input}" "${outputPrefix}"`;

        exec(command, (err, stdout, stderr) => {
            if (err) {
                console.error('Error during PDF conversion:', err.message);
                console.error(stderr);
                return;
            }
            console.log('PDF converted successfully.');

            // Delete the original PDF file
            fs.unlink(input, (unlinkErr) => {
                if (unlinkErr) {
                    console.error('Failed to delete original PDF:', unlinkErr.message);
                } else {
                    console.log(`Deleted original file: ${fileName}`);
                }
            });
        });
    } else if (['.jpg', '.jpeg', '.png', '.webp', '.tiff'].includes(ext)) {
        try {
            const image = sharp(input);
            const outputImagePath = path.join(outputDir, 'page-1.jpg');

            await image.jpeg({ quality: 90 }).toFile(outputImagePath);

            console.log('Image converted to JPEG successfully.');

            // Delete the original image file
            fs.unlink(input, (unlinkErr) => {
                if (unlinkErr) {
                    console.error('Failed to delete original image:', unlinkErr.message);
                } else {
                    console.log(`Deleted original image: ${fileName}`);
                }
            });
        } catch (err) {
            console.error('Error during image conversion:', err.message);
        }
    } else {
        console.warn(`Unsupported file type for: ${fileName}`);
    }
};

module.exports = convertFiles;
