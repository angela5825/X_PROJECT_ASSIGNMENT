import mongoose from 'mongoose'


// Message 모델 정의
// Message 모델은 채팅 메시지를 저장하는 데 사용되며, 각 메시지는 특정 채팅방(roomId)에 속하고, 발신자(senderId)와 내용을 포함합니다. 또한 메시지 유형(messageType), 읽은 사용자 목록(readBy), 삭제 여부(isDeleted) 등의 정보를 포함합니다.
const MessageSchema = new mongoose.Schema(
    {
        roomId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Chatroom',
            required: true,
            index: true // roomId에 인덱스를 생성하여 메시지 검색을 최적화
        },
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true // senderId에 인덱스를 생성하여 메시지 검색을 최적화
        },
        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },
        messageType: {
            type: String,
            enum: ['text', 'image', 'file'],
            default: 'text'
        },
        readBy: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }],
        isDeleted: {
            type: Boolean,
            default: false
        }   
    }, { timestamps: true })


// index를 roomId와 createdAt 필드에 생성하여 메시지 검색을 최적화
MessageSchema.index({ roomId: 1, createdAt: -1 }) // roomId와 createdAt에 인덱스를 생성하여 메시지 검색을 최적화

const Message = mongoose.model('Message', MessageSchema)

export default Message