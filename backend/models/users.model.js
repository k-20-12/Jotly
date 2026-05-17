// import mongoose from "mongoose";
// const Schema = mongoose.Schema;

// const userSchema = new Schema({
//     fullName:{ type: String },
//     email:{ type: String },
//     password:{ type: String },
//     createdOn:{ type: Date, default: new Date().getTime() },
// });

// export default mongoose.model("User", userSchema);

import mongoose from "mongoose";

const Schema = mongoose.Schema;

const userSchema = new Schema({
  fullName: {
    type: String,
    required: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
  },

  password: {
    type: String,
    required: true,
  },

  createdOn: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("User", userSchema);