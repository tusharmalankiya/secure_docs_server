const path = require("path");
const fs = require("fs");
const fsp = require("fs").promises;
const sharp = require("sharp");
const { promisify } = require("util");
const { exec } = require("child_process");
const File = require("../models/File");

const execAsync = promisify(exec);

const convertFiles = async (
  fileName,
  secureLink,
  watermarkText = "CONFIDENTIAL",
) => {
  const input = path.join(__dirname, `../assets/uploads/${fileName}`);
  const outputDir = path.join(
    __dirname,
    `../assets/converted/${secureLink}/${fileName}`,
  );

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const ext = path.extname(fileName).toLowerCase();

  const addWatermark = async (imgPath) => {
    try {
      const imageBuffer = await fsp.readFile(imgPath);
      const image = sharp(imageBuffer);
      const metadata = await image.metadata();

      const svgOverlay = `
        <svg width="${metadata.width}" height="${metadata.height}">
          <text x="50%" y="50%" font-size="48" text-anchor="middle"
            fill="rgba(255,0,0,0.05)" transform="rotate(-45, ${metadata.width / 2}, ${metadata.height / 2})"
            font-family="Arial, sans-serif">
            ${watermarkText}
          </text>
        </svg>`;

      const watermarkedBuffer = await image
        .composite([{ input: Buffer.from(svgOverlay), gravity: "center" }])
        .toBuffer();

      await fsp.writeFile(imgPath, watermarkedBuffer);

      console.log(`Watermarked ${path.basename(imgPath)}`);
    } catch (err) {
      console.error(`Failed to watermark ${imgPath}:`, err.message);
    }
  };

  if (ext === ".pdf") {
    const outputPrefix = path.join(outputDir, "page");

    const command = `pdftoppm -jpeg -r 150 "${input}" "${outputPrefix}"`;

    try {
      await execAsync(command);
      console.log("PDF converted successfully.");

      // const files = (await fsp.readdir(outputDir)).filter((file) =>
      //   file.endsWith(".jpg"),
      // );
      // for (const file of files) {
      //   const imgPath = path.join(outputDir, file);
      //   await addWatermark(imgPath);
      // }

      const files = (await fsp.readdir(outputDir)).filter((file) =>
        file.endsWith(".jpg"),
      );

      for (const file of files) {
        const newName = file.replace(/page-0+(\d+)\.jpg$/, "page-$1.jpg");
        const imgPath = path.join(outputDir, newName);

        if (file !== newName) {
          await fsp.rename(path.join(outputDir, file), imgPath);
        }

        await addWatermark(imgPath);
      }

      // New files
      const new_files = (await fsp.readdir(outputDir)).filter((file) =>
        file.endsWith(".jpg"),
      );

      for (const file of new_files) {
        const pageNumber = Number(file.split("-")[1].split(".")[0])
        const filePath = path.join(outputDir, file);
        const fileData = fs.readFileSync(filePath);
        const fileDoc = new File({
          secureLink: secureLink,
          fileName: fileName,
          pageNumber: pageNumber,
          fileData: fileData
        });

        await fileDoc.save();
        console.log(`page-${pageNumber} of file ${fileName} saved`);
      }

      // await fsp.unlink(input);
      // await fsp.rm(outputDir, { recursive: true, force: true });

      console.log(`Deleted original file: ${fileName}`);
    } catch (err) {
      console.error("Error during PDF conversion:", err.message);
    }
  } else if ([".jpg", ".jpeg", ".png", ".webp", ".tiff"].includes(ext)) {
    try {
      const image = sharp(input);
      const outputImagePath = path.join(outputDir, "page-1.jpg");

      await image.jpeg({ quality: 90 }).toFile(outputImagePath);
      console.log("Image converted to JPEG successfully.");

      await addWatermark(outputImagePath);

      const fileData = fs.readFileSync(outputImagePath);
      const fileDoc = new File({
        secureLink: secureLink,
        fileName: fileName,
        pageNumber: 1,
        fileData: fileData
      });

      await fileDoc.save();
      console.log(`page-${pageNumber} of file ${fileName} saved`);

      
      console.log(`Deleted original image: ${fileName}`);
    } catch (err) {
      console.error("Error during image conversion:", err.message);
    }
  } else {
    console.warn(`Unsupported file type for: ${fileName}`);
  }
  await fsp.unlink(input);
  await fsp.rm(outputDir, { recursive: true, force: true });
};

module.exports = convertFiles;
