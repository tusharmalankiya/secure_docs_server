require("dotenv").config();

//imports
const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const morgan = require('morgan');
const cors = require("cors");
const path = require("path");
const fs = require("fs");

//imports from files
const commonRoutes = require("./routes/commonRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const authRoutes = require("./routes/authRoutes");
// const { auth } = require("./middlewares/authMiddleware");
//----------------------------------------------------

const app = express();

//***********************middlwares********************** */
// cors to allow cross-origin requests from the frontend
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));

// morgan for logging requests in development mode
// app.use(morgan('combined')); // for production
app.use(morgan('dev')); // for development

// express.json() to parse JSON bodies
app.use(express.json());

// server static files from the assets directory
// const assetsDir = path.join(__dirname, 'assets');
// if (!fs.existsSync(assetsDir)) {
//   fs.mkdirSync(assetsDir);
// }
// app.use("/assets", express.static(assetsDir));

app.use(express.static(
  path.join(__dirname, "../client/build")
));


// cookieParser to parse cookies
app.use(cookieParser());

//routes
app.use("/api/secure-docs", commonRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.get("/{*splat}", (req, res) => {
  res.sendFile(
    path.join(__dirname, "../client/build/index.html")
  );
});

app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
})
//database connection
mongoose
    .connect(process.env.MONGO_URI)
    .then((result) => {
        //server
        app.listen(process.env.PORT, '0.0.0.0', () => {
            console.log(`Server is running on port ${process.env.PORT}`);
        });
    })
    .catch((err) => {
        console.log(err);
    });



// app.listen(process.env.PORT, '0.0.0.0', () => {
//     console.log(
//         `connected to database and listening on port ${process.env.PORT}`
//     );
// });