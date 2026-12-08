import ChatRoom from '../models/Chatroom.js'
import Users from '../models/Users.js'
import { createDirectKey, isRoomMember, isFriend, uniqueObjectIds, isValidObjectId } from '../utils/chatUtils.js'



// 1:1 채팅방 생성
export const createDirectChatRoom = async (req, res) => {
  try {
    const { friendId } = req.body
    const userId = req.user._id

    // 친구 ID가 제공되지 않은 경우
    if (!friendId) {
      return res.status(400).json({ message: '친구 ID가 필요합니다.' })
    }
    if (!isValidObjectId(friendId)) {
      return res.status(400).json({ message: '올바르지 않은 친구 ID입니다.' })
    }

    // 친구 관계 확인
    const friend = await Users.findById(friendId)

    if (!friend) {
      return res.status(404).json({ message: '친구를 찾을 수 없습니다.' })
    }
    if (String(friend._id) === String(userId)) {
      return res.status(400).json({ message: '자신과의 채팅방은 생성할 수 없습니다.' })
    }
    if (!isFriend(req.user, friendId)) {
      return res.status(403).json({ message: '친구가 아닌 사용자와는 채팅방을 생성할 수 없습니다.' })
    }

    // 이미 존재하는 채팅방 확인
    const directKey = createDirectKey(userId, friendId)
    let chatRoom = await ChatRoom.findOne({ directKey })
    let isNewRoom = false

    // 채팅방이 존재하지 않으면 새로 생성
    if (!chatRoom) {
      try {
        chatRoom = await ChatRoom.create({
          type: "direct",
          members: [req.user._id, friend._id],
          directKey
        })
        isNewRoom = true
      } catch (error) {
        if (error?.code !== 11000) throw error
        chatRoom = await ChatRoom.findOne({ directKey })
      }
    }

    // 채팅방 멤버 정보 가져오기
    // chatRoom 을 populate하여 members 필드에 name과 id를 가져오도록 수정
    // roomPopulate를 사용하여 members 필드에 name과 id를 가져오도록 수정
    await chatRoom.populate('members', 'name id')
    return res.status(isNewRoom ? 201 : 200).json({
      message: isNewRoom ? "1:1 채팅방이 생성되었습니다." : "기존 1:1 채팅방을 반환합니다.",
      chatRoom
    })
  } catch (error) {
    console.error("1:1 채팅방 생성 오류:", error)
    return res.status(500).json({ message: "1:1 채팅방 생성 중 오류가 발생했습니다." })
  }
}


// 그룹 채팅방 생성
export const createGroupChatRoom = async (req, res) => {
  try {
    const { memberIds } = req.body
    const userId = req.user._id

    // 멤버 목록이 배열인지 확인
    if (!Array.isArray(memberIds)) {
      return res.status(400).json({
        message: '멤버 ID 목록이 필요합니다.'
      })
    }

    // 잘못된 MongoDB ObjectId가 포함되어 있는지 확인
    if (memberIds.some((id) => !isValidObjectId(id))) {
      return res.status(400).json({
        message: '올바르지 않은 멤버 ID가 포함되어 있습니다.'
      })
    }


    const members = uniqueObjectIds(memberIds)
    // 그룹 채팅방 생성 시, 요청한 사용자도 멤버에 포함되도록 추가
    if (!members.some((id) => String(id) === String(userId))) {
      members.push(userId)
    }
    if (members.length < 2) {
      return res.status(400).json({ message: '그룹 채팅방은 최소 2명 이상의 멤버가 필요합니다.' })
    }

    // 멤버들이 실제로 존재하는 사용자들인지 확인
    const users = await Users.find({ _id: { $in: members } })
    if (users.length !== members.length) {
      return res.status(404).json({ message: "일부 멤버를 찾을 수 없습니다." })
    }
    if (!members.every((id) => isFriend(req.user, id) || String(id) === String(userId))) {
      return res.status(403).json({ message: "친구가 아닌 사용자를 그룹 채팅방에 추가할 수 없습니다." })
    }

    // 채팅방 생성시 owner 필드에 요청한 사용자의 ID를 저장
    // members 필드에는 요청한 사용자도 포함되도록 추가
    const chatRoom = await ChatRoom.create({
      type: "group",
      members,
      owner: userId
    })
    await chatRoom.populate('members', 'name id')
    return res.status(201).json({
      message: "그룹 채팅방이 생성되었습니다.",
      chatRoom
    })
  } catch (error) {
    console.error("그룹 채팅방 생성 오류:", error)
    return res.status(500).json({ message: "그룹 채팅방 생성 중 오류가 발생했습니다." })
  }
}

// 사용자가 속한 모든 채팅방 조회
export const getUserChatRooms = async (req, res) => {
  try {
    const userId = req.user._id

    const chatRooms = await ChatRoom.find({ members: userId })
      .sort({ lastMessageTime: -1, updatedAt: -1 })
      .populate('members', 'name id profileImage')
      .populate(
        "lastMessage",
        "content senderId createdAt"
      )
    return res.status(200).json({ chatRooms })
  } catch (error) {
    console.error("사용자 채팅방 조회 오류:", error)
    return res.status(500).json({ message: "사용자 채팅방 조회 중 오류가 발생했습니다." })
  }
}

// 특정 채팅방 조회
export const getChatRoomById = async (req, res) => {
  try {
    const { roomId } = req.params
    const userId = req.user._id
    if (!isValidObjectId(roomId)) {
      return res.status(400).json({ message: "올바르지 않은 채팅방 ID입니다." })
    }

    // 채팅방 조회 및 멤버 정보 가져오기
    const chatRoom = await ChatRoom.findById(roomId).populate('members', 'name id')
    if (!chatRoom) {
      return res.status(404).json({ message: "채팅방을 찾을 수 없습니다." })
    }
    if (!isRoomMember(chatRoom, userId)) {
      return res.status(403).json({ message: "사용자가 속한 채팅방이 아닙니다." })
    }
    return res.status(200).json({ chatRoom })
  } catch (error) {
    console.error("채팅방 조회 오류:", error)
    return res.status(500).json({ message: "채팅방 조회 중 오류가 발생했습니다." })
  }
}



