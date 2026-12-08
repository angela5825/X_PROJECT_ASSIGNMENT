import mongoose, { mongo } from "mongoose"

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true],
        trim: true,
        minlength: 1,
    },
    id: {
        type: String,
        required: [true],
        trim: true,
        unique: true,
        minlength: 3
    },
    password: {
        type: String,
        required: [true],
        trim: true,
        //unique: true,
        minlength: 4
    },

    // --- 프로필 --- 
    birth: {
        type: Date
    },
    profileImage: {
        type: String,
        default: ""
    },
    intro: {
        type: String,
        default: ""
    },
    profileCompleted: {      // 회원가입이 완료되었는지 확인하기 위함
        type: Boolean,
        default: false
    },
    // ---------------------------------------------
    //-- 친구 목록 --
    friends: [{
        type: mongoose.Schema.Types.ObjectId,

        ref: "User" // User 모델을 참조
    }],

    // 내가 받은 친구 신청
    receivedRequests: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],
    // 내가 보낸 친구 신청
    sentRequests: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
    ],

},

    {
        timestamps: true
    }
)

const User = mongoose.model("User", UserSchema)

export default User