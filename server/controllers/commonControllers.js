// controller for getting the home page
module.exports.getHomePage = (req, res) => {
    res.status(200).json({message: "Welcome to Home Page"});
}
