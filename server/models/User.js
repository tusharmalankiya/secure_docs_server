const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
    {
        fullname:{
            type: String,
            maxLength: [30, "Full name should not exceed more than 20 characters"],
            required: [true, "please enter fullname"],
            trim: true,
        },

        username: {
            type: String,
            required: [true, "please enter username"],
            // unique: true,
            // lowercase: true,
            maxLength: [20, "username should not be more than 20 characters"],
        },

        password: {
            type: String,
            required: [true, "please enter a password"],
            // minLength: [8, "please enter at least 8 characters"],
        },

        role:{
            type: String,
            required: true,
            default: 'user'
        },
        
        active: {
            type: Boolean,
            required: true,
            default: false,
        }
    },
    { timestamps: true }
);

userSchema.pre("save", async function (next) {
    console.log("into pre save");
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt();
    this.password = await bcrypt.hash(this.password, salt);
    // console.log(this);
    next();
});

userSchema.post("validate", function(error, doc, next){
    // console.log(Object.entries(error.errors)[0].);
    if(error.name === 'ValidationError'){
        for (const [field, err] of Object.entries(error.errors)){
            if(field === 'fullname'){
                error.fullnameError = err.message;
                break;
            }
        }
    }
    next(error);
})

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

const User = mongoose.model("User", userSchema);

module.exports = User;