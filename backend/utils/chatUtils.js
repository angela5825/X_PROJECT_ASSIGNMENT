import mongoose from 'mongoose'

// chatroomController.js, messageController.js, chatSocket.js에서 사용되는 유틸리티 함수들을 정의
// 여러번 사용되는 함수를 분리해 진행

// createDirectKey: 두 사용자 간의 1:1 채팅방을 생성할 때, 고유한 키를 생성하는 함수
// userId1과 userId2를 받아서, 두 ID를 정렬한 후 ":"로 연결하여 고유한 키를 생성
export const createDirectKey = (userId1, userId2) => (
    [String(userId1), String(userId2)].sort().join(":")
)


//isValidObjectId: 주어진 ID가 유효한 MongoDB ObjectId인지 확인하는 함수
export const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id)

// isRoomMember: 주어진 사용자 ID가 채팅방의 멤버인지 확인하는 함수
export const isRoomMember = (room, userId) => {
    if (!room || !room.members) return false
    return room.members.some(member => {
        const memberId = member?._id ?? member
        return String(memberId) === String(userId)
    })
}

// isFriend: 주어진 사용자 ID가 친구 목록에 있는지 확인하는 함수
export const isFriend = (user, friendId) => {
    if (!user || !user.friends) return false
    return user.friends.some(friend => {
        const savedFriendId = friend?._id ?? friend
        return String(savedFriendId) === String(friendId)
    })
}

// uniqueObjectIds: 주어진 배열에서 중복된 ObjectId를 제거하고, 고유한 ObjectId 배열을 반환하는 함수
export const uniqueObjectIds = (ids = []) => {
    if (!Array.isArray(ids)) return []
    
    const uniqueIds = new Set()
    ids.forEach(id => {
      if (mongoose.Types.ObjectId.isValid(id)) {
        uniqueIds.add(String(id))
      }
    })
    return Array.from(uniqueIds).map(id => new mongoose.Types.ObjectId(id))
}


// normalizeMessage: 메시지 내용을 정규화하여 반환하는 함수
export const normalizeMessage = (message) => (
    typeof message === 'string' ? message.trim() : ""
)



