const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema({
    secureLink: {
        type: String,
        required: true
    },
    
    fileName: {
        type: String,
        required: true
    },

    pageNumber: {
        type: Number,
        required: true
    },

    fileData: {
        type: Buffer,
        required: true
    },

})

const File = mongoose.model("File", fileSchema);

module.exports = File;