import mongoose from 'mongoose'

const ChatroomSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ['direct', 'group'],
            required: true
        },
        name: {
            type: String,
            trim: true,
            maxlength: 20,
            default: ""
        },
        members: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }],
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },
        directKey: {
            type: String,
            unique: true,
            sparse: true
        },
        lastMessage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Message', 
            default: null
        },
        lastMessageTime: {
            type: Date,
            default: Date.now
        }

    }, { timestamps: true })




// index를 members 필드에 생성하여 멤버 검색을 최적화
ChatroomSchema.index({ members: 1})
ChatroomSchema.index({lastMessageTime: -1}) // 최근 메시지 시간 기준으로 정렬       

// Chatroom 모델을 생성하고 내보내기
const Chatroom = mongoose.model('Chatroom', ChatroomSchema)


export default Chatroom