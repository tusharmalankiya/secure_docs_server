const mongoose = require("mongoose");


const userSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId, ref: "User", required: true
        },

        albumName: {
            type: String,
            // unique: true,
            required: true,
        },

        secureLink: {
            type: String,
            // required: true,
            unique: true
            // minLength: [8, "please enter at least 8 characters"],
        },

        filesInfo: {
            type: Array,
            required: true,
            default: []

        },
        active: {
            type: Boolean,
            default: false
        }
        // createdAt: {
        //     type: Date,
        //     default: Date.now
        // },
    },
    { timestamps: true }
);

// userSchema.statics.login = async function (username, password) {
//     const user = await this.findOne({ username });
//     if (user) {
//         const auth = await bcrypt.compare(password, user.password);
//         if (auth) {
//             return user;
//         }
//         throw Error("incorrect password");
//     }
//     throw Error("incorrect username");
// };

const Document = mongoose.model("Document", userSchema);

module.exports = Document;