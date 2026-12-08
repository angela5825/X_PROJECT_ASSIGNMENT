//chatSocket.js
import { Server } from "socket.io"
import { socketAuth } from "../middleware/socket.js"
import ChatRoom from "../models/Chatroom.js"
import Message from "../models/Message.js"
import { isRoomMember, normalizeMessage, isValidObjectId } from "../utils/chatUtils.js"



// reply: 클라이언트에게 응답을 보내는 함수
// callback을 전달받아, callback이 함수인지 확인 후 payload를 전달하여 응답
const reply = (callback, payload) => {
    if (typeof callback === "function") {
        callback(payload)
    }
}

// 채팅관련 소켓 이벤트 등록
// io: Socket.IO 서버 인스턴스, socket: 클라이언트 소켓 인스턴스

// registerChatSocket: 클라이언트 소켓 이벤트 등록
export const registerChatSocket = (io, socket) => {
    // 클라이언트가 채팅방에 입장할 때
    socket.on("room:join", async (payload = {}, callback) => {
        try {
            const { roomId } = payload

            if (!isValidObjectId(roomId)) {
                return reply(callback, { success: false, message: "올바르지 않은 채팅방 ID입니다." })
            }

            // 채팅방 존재 여부 및 멤버 여부 확인
            const chatRoom = await ChatRoom.findById(roomId)
            if (!chatRoom) {
                return reply(callback, { success: false, message: "채팅방을 찾을 수 없습니다." })
            }   

            if (!isRoomMember(chatRoom, socket.user._id)) {
                return reply(callback, { success: false, message: "사용자가 속한 채팅방이 아닙니다." })
            }

            // 클라이언트를 해당 채팅방에 입장시킴
            await socket.join(String(chatRoom._id))

            return reply(callback, { success: true, message: "채팅방에 입장했습니다.", roomId: String(chatRoom._id) })
        } catch (error) {
            return reply(callback, { success: false, message: "채팅방 입장 중 오류가 발생했습니다." })
        }
    })

    // 클라이언트가 채팅방에서 나갈 때
    socket.on("room:leave", async (payload = {}, callback) => {
        try {
            const { roomId } = payload
            if (!isValidObjectId(roomId)) {
                return reply(callback, { success: false, message: "올바르지 않은 채팅방 ID입니다." })
            }
            
            // 클라이언트를 해당 채팅방에서 나감
            await socket.leave(String(roomId))

            return reply(callback, { success: true, message: "채팅방에서 나갔습니다.", roomId: String(roomId) })
        } catch (error) {
            return reply(callback, { success: false, message: "채팅방 나가기 중 오류가 발생했습니다." })
        }
    })
}
            