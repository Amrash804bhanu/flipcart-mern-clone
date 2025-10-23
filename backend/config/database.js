const mongoose = require('mongoose');

const connectDatabase = () => {
    // Read the URI here, not at the top of the file
    mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log("Mongoose Connected");
        })
        .catch((error) => {
            console.error("MongoDB Connection Error:", error.message);
        });
}

module.exports = connectDatabase;
