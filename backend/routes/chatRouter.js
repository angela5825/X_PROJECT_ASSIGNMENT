import express from "express"
import { isAuth } from "../middleware/auth.js"
import { createDirectChatRoom, createGroupChatRoom, getChatRoomById, getUserChatRooms } from "../controllers/chatroomController.js"
import { createMessage, getMessages, markMessagesRead } from "../controllers/messageController.js" 

const router = express.Router()

// 채팅방 생성 (1:1 채팅)
router.post("/rooms/direct", isAuth, createDirectChatRoom)
// 채팅방 생성 (그룹 채팅)
router.post("/rooms/group", isAuth, createGroupChatRoom)
// 사용자가 속한 모든 채팅방 조회
router.get("/rooms", isAuth, getUserChatRooms)
// 특정 채팅방 조회
router.get("/rooms/:roomId", isAuth, getChatRoomById)
// 메세지 생성 및 조회
router.post("/rooms/:roomId/messages", isAuth, createMessage)
router.get("/rooms/:roomId/messages", isAuth, getMessages)
//메세지 읽음 처리
router.patch("/rooms/:roomId/read", isAuth, markMessagesRead)

export default router