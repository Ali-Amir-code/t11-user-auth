import mongoose from "mongoose";

export default async function () {

    if (!process.env.MONGO_URI) {
        console.log("Unable to get Database Connection String");
        process.exit(1);
    }
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to Database");
    } catch (e) {
        console.log("Unable to connect to Database");
        process.exit(1);
    }
}