const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

const convertFiles = (filename, foldername) => {
    const input = path.join(__dirname, `../assets/uploads/${filename}`);
    const outputDir = path.join(__dirname, `../assets/converted/${foldername}`);

    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputPrefix = path.join(outputDir, 'page');

    // Escape paths safely in case they have spaces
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
                console.log(`Deleted original file: ${filename}`);
            }
        });
    });
};

module.exports = convertFiles;