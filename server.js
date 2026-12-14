import "dotenv/config";
import { connectDB, createApp } from "./app.js";

const PORT = process.env.PORT || 3000;
const app = createApp();

try {
    await connectDB();
    console.log("MongoDB connected");
} catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
}

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
