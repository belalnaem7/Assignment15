import mongoose from "mongoose";
const connectDB = async () => {
  await mongoose
    .connect(process.env.LOCAL_DATA_BASE_URL as string)
    .then(() => {
      console.log("MongoDB connected success");
    })
    .catch((error) => {
      console.log("MongoDB connected error", error);
    });
};
export default connectDB;
