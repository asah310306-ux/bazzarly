import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
    try {
        let mongoUrl = (process.env.MONGODB_URL || "").trim().replace(/\/$/, "");

        // Strip any database name from URL to avoid "Glipkart/Glipkart" namespace.
        // e.g. mongodb://localhost:27017/Glipkart -> mongodb://localhost:27017
        const parts = mongoUrl.split("/");
        // parts: ["mongodb:", "", "localhost:27017"] or ["mongodb:", "", "localhost:27017", "Glipkart"]
        if (parts.length > 3 && parts[parts.length - 1]) {
            parts.pop();
            mongoUrl = parts.join("/");
        }

        const connectionString = `${mongoUrl}/${DB_NAME}`;
        const connnectionInstance = await mongoose.connect(connectionString);
        console.log(`\n MongoDB connected !! DB HOST:${connnectionInstance.connection.host}`);
    } catch (error) {
        console.log("MONGODB connection error", error);
        process.exit(1);
    }
};
export default connectDB;