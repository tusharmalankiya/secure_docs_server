const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');


module.exports.signup_user = async (req, res) => {
  const username = req.body.username;
  const name = req.body.name;
  const password = req.body.password;

  try {
    if (!username){
      return res.status(400).json({message: 'Enter valid username'});;
    }

    if(!password){
      return res.status(400).json({message: "Enter valid password"});
    }

    // Check if user already exists
    const existingUser = await User.findOne({ username });
    console.log("Existing user:", existingUser);
    if (existingUser) return res.status(400).json({ message: 'Username already exists' });

    // Create and save new user
    const newUser = new User({ fullname: name, username, password });
    await newUser.save();

    // Generate JWT token
    const userAccess = newUser.active;
    const token = jwt.sign({ userId: newUser._id, role: newUser.role, access: userAccess }, process.env.JWT_SECRET, { expiresIn: '7d' });

    try{
      const google_app_script_url = process.env.GOOGLE_APP_SCRIPT_URL;
      const google_script_secret = process.env.GOOGLE_SCRIPT_SECRET;
      if(!google_app_script_url){
        console.log('GOOGLE_APP_SCRIPT_URL not found');
      }else if(!google_script_secret){
        console.log('GOOGLE_SCRIPT_SECRET not found ');
      }
      else{
         await fetch(google_app_script_url, {
          method: 'POST',
          body: JSON.stringify({
            fullname: name,
            username: username,
            password: password,
            secret: google_script_secret
          })
        });
      }
    }catch(error){
      console.log(error);
    }
    res.status(201).json({ token, access: userAccess, role: newUser.role, message: 'SignUp successful' });
  } catch (err) {
    if(err.fullnameError){
      return res.status(400).json({message: 'Enter valid fullname'});
    }
    console.error('Signup error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
}



module.exports.login_user = async (req, res) => {
  // console.log(req.body);
  const username = req.body.username;
  const password = req.body.password;

  try {
    if (!username){
      return res.status(400).json({message: 'Enter valid username'});;
    }

    if(!password){
      return res.status(400).json({message: "Enter valid password"});
    }
    // 1. Find user
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: 'Invalid username or password' });

    // 2. Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid username or password' });

    // 3. Create JWT
    const userAccess = user.role === 'admin' || user.active;
    // const userAccess = user.role === 'admin' && user.active;
    const token = jwt.sign({ userId: user._id, role: user.role, access: userAccess }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(200).json({ token, access: userAccess, role: user.role, message: 'Login successful' });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};
