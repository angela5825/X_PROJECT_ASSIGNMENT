import ChatRoom from '../models/Chatroom.js'
import Message from '../models/Message.js'
import Users from '../models/Users.js'
import { isRoomMember, isFriend, uniqueObjectIds, normalizeMessage, isValidObjectId } from '../utils/chatUtils.js'


// 메시지 생성 및 저장
export const createMessage = async (req, res) => {
  try {
    const { roomId } = req.params
    const { content } = req.body
    const userId = req.user._id

    if (!isValidObjectId(roomId)) {
      return res.status(400).json({ message: '올바르지 않은 채팅방 ID입니다.' })
    }

    // 채팅방 존재 여부 및 멤버 여부 확인
    const chatRoom = await ChatRoom.findById(roomId)
    if (!chatRoom) {
      return res.status(404).json({ message: '채팅방을 찾을 수 없습니다.' })
    }
    if (!isRoomMember(chatRoom, userId)) {
      return res.status(403).json({ message: '사용자가 속한 채팅방이 아닙니다.' })
    }

    const messageContent = normalizeMessage(content)
    if (!messageContent) {
      return res.status(400).json({ message: '메시지 내용을 입력해주세요.' })
    }
    if (messageContent.length > 1000) {
      return res.status(400).json({ message: '메시지는 1000자 이하로 입력해주세요.' })
    }

    // 메시지 생성 시 보낸 사용자는 읽은 사용자로 저장
    const newMessage = await Message.create({
      roomId: chatRoom._id,
      senderId: userId,
      content: messageContent,
      readBy: [userId]
    })

    // 채팅방의 마지막 메시지와 마지막 메시지 시간을 갱신
    chatRoom.lastMessage = newMessage._id
    chatRoom.lastMessageTime = newMessage.createdAt
    await chatRoom.save()

    await newMessage.populate('senderId', 'name id profileImage')

    // Socket.IO가 연결되어 있으면 채팅방에 새 메시지 전송
    const io = req.app.get('io')
    if (io) {
      io.to(String(chatRoom._id)).emit('message:new', newMessage)
    }

    return res.status(201).json({
      message: '메시지가 저장되었습니다.',
      newMessage
    })
  } catch (error) {
    console.error('메시지 저장 오류:', error)
    return res.status(500).json({ message: '메시지 저장 중 오류가 발생했습니다.' })
  }
}


/// 특정 채팅방의 메시지 목록 조회
export const getMessages = async (req, res) => {
  try {
    const { roomId } = req.params
    const userId = req.user._id

    if (!isValidObjectId(roomId)) {
      return res.status(400).json({ message: '올바르지 않은 채팅방 ID입니다.' })
    }

    // 채팅방 존재 여부 및 멤버 여부 확인
    const chatRoom = await ChatRoom.findById(roomId)
    if (!chatRoom) {
      return res.status(404).json({ message: '채팅방을 찾을 수 없습니다.' })
    }
    if (!isRoomMember(chatRoom, userId)) {
      return res.status(403).json({ message: '사용자가 속한 채팅방이 아닙니다.' })
    }

    // 한 번에 조회할 메시지 개수 설정 (기본 50개, 최대 100개)
    const requestedLimit = Number(req.query.limit)
    const messageLimit = Number.isInteger(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 100)
      : 50

    const messageFilter = {
      roomId: chatRoom._id,
      isDeleted: false
    }

    // before가 있으면 해당 시간보다 이전에 생성된 메시지만 조회
    if (req.query.before) {
      const beforeDate = new Date(req.query.before)
      if (Number.isNaN(beforeDate.getTime())) {
        return res.status(400).json({ message: 'before 날짜 형식이 올바르지 않습니다.' })
      }
      messageFilter.createdAt = { $lt: beforeDate }
    }

    // 다음 메시지가 더 있는지 확인하기 위해 요청 개수보다 1개 더 조회
    const messageList = await Message.find(messageFilter)
      .sort({ createdAt: -1 })
      .limit(messageLimit + 1)
      .populate('senderId', 'name id profileImage')

    const hasMore = messageList.length > messageLimit
    const messages = messageList.slice(0, messageLimit).reverse()

    return res.status(200).json({
      messages,
      hasMore,
      nextBefore: hasMore && messages.length > 0 ? messages[0].createdAt : null
    })
  } catch (error) {
    console.error('메시지 조회 오류:', error)
    return res.status(500).json({ message: '메시지 조회 중 오류가 발생했습니다.' })
  }
}




// 채팅방 메시지 읽음 처리
export const markMessagesRead = async (req, res) => {
  try {
    const { roomId } = req.params
    const userId = req.user._id

    if (!isValidObjectId(roomId)) {
      return res.status(400).json({ message: '올바르지 않은 채팅방 ID입니다.' })
    }

    // 채팅방 존재 여부 및 멤버 여부 확인
    const chatRoom = await ChatRoom.findById(roomId)
    if (!chatRoom) {
      return res.status(404).json({ message: '채팅방을 찾을 수 없습니다.' })
    }
    if (!isRoomMember(chatRoom, userId)) {
      return res.status(403).json({ message: '사용자가 속한 채팅방이 아닙니다.' })
    }

    const result = await Message.updateMany(
      {
        roomId: chatRoom._id,
        senderId: { $ne: userId },
        isDeleted: false,
        readBy: { $ne: userId }
      },
      {
        $addToSet: { readBy: userId }
      }
    )

    return res.status(200).json({
      message: '읽음 처리되었습니다.',
      modifiedCount: result.modifiedCount
    })
  } catch (error) {
    console.error('메시지 읽음 처리 오류:', error)
    return res.status(500).json({ message: '읽음 처리 중 오류가 발생했습니다.' })
  }
}
