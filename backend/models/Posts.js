import mongoose from "mongoose";

const PostSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "제목은 필수입니다."],
            trim: true,
            minlength: 2
        },
        content: {
            type: String,
            required: [true, "내용은 필수입니다."],
            minlength: 2
        },
        uid: {
            type: String,
            required: true
        },
        imageUrl: {
            type: String,
            default: ""
        },
        hashtags: { type: String },
        likes: { type: Number, default: 0 },
        dislikes: { type: Number, default: 0 },
        viewCnt: { type: Number, default: 0 }
    }, {
    timestamps: true
}
)

const Posts = mongoose.model("Posts", PostSchema)

export default Posts