import User from "../models/Users.js"

// 전체 사용자 조회
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password")

    return res.status(200).json({
      success: true,
      users,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      success: false,
      message: "회원 조회 실패",
    })
  }
}

// 아이디로 사용자 검색

export const searchUsers = async (req, res) => {
  try {
    const { searchId } = req.query

    if (!searchId) {
      return res.status(400).json({
        message: "검색할 아이디를 입력해주세요.",
      })
    }

    const users = await User.find({
      id: {
        $regex: searchId,
        $options: "i",
      },
    }).select("-password")

    if (users.length === 0) {
      return res.status(200).json({
        message: "검색 결과 없음",
        users: [],
      })
    }

    return res.status(200).json({
      users,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      message: "사용자 검색 실패",
    })
  }
}
// 팔로우 신청
export const sendFollowRequest = async (req, res) => {
  try {
    const sender = req.user
    const { receiverId } = req.body

    if (!receiverId) {
      return res.status(400).json({
        message: "팔로우 신청을 보낼 사용자 아이디가 필요합니다.",
      })
    }

    const receiver = await User.findOne({
      id: receiverId,
    })

    if (!receiver) {
      return res.status(404).json({
        message: "수신자를 찾을 수 없습니다.",
      })
    }

    if (sender._id.equals(receiver._id)) {
      return res.status(400).json({
        message: "자기 자신에게는 팔로우 신청을 보낼 수 없습니다.",
      })
    }

    const alreadyFriends =
      sender.friends.includes(receiver._id) &&
      receiver.friends.includes(sender._id)

    if (alreadyFriends) {
      return res.status(400).json({
        message: `${receiver.name}님과 이미 친구입니다.`,
      })
    }

    if (receiver.receivedRequests.includes(sender._id)) {
      return res.status(400).json({
        message: `이미 ${receiver.name}님에게 팔로우 신청을 보냈습니다.`,
      })
    }

    if (sender.receivedRequests.includes(receiver._id)) {
      return res.status(400).json({
        message: `${receiver.name}님에게 이미 팔로우 신청을 받았습니다.`,
      })
    }

    receiver.receivedRequests.push(sender._id)
    sender.sentRequests.push(receiver._id)

    await receiver.save()
    await sender.save()

    return res.status(200).json({
      message: `${sender.id}님이 ${receiver.id}님에게 팔로우 신청을 보냈습니다.`,
    })
  } catch (error) {
    console.error("팔로우 신청 실패:", error)

    return res.status(500).json({
      message: "팔로우 신청 실패",
    })
  }
}
// 받은 팔로우 신청 목록
export const getReceivedRequests = async (req, res) => {
  try {
    const user = req.user

    const receivedRequests = await User.find({
      _id: {
        $in: user.receivedRequests,
      },
    }).select("-password")

    return res.status(200).json({
      receivedRequests,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      message: "팔로우 신청 목록 조회 실패",
    })
  }
}

// 보낸 팔로우 신청 목록
export const getSentRequests = async (req, res) => {
  try {
    const user = req.user

    const sentRequests = await User.find({
      _id: {
        $in: user.sentRequests,
      },
    }).select("-password")

    return res.status(200).json({
      sentRequests,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      message: "보낸 팔로우 신청 목록 조회 실패",
    })
  }
}
// 팔로우 신청 수락
export const acceptFollowRequest = async (req, res) => {
  try {
    const { senderId } = req.body

    const sender = await User.findOne({
      id: senderId,
    })

    const receiver = req.user

    if (!sender) {
      return res.status(404).json({
        message: "신청자를 찾을 수 없습니다.",
      })
    }

    const hasRequest = receiver.receivedRequests.includes(sender._id)

    if (!hasRequest) {
      return res.status(400).json({
        message: "팔로우 신청이 존재하지 않습니다.",
      })
    }

    if (!receiver.friends.includes(sender._id)) {
      receiver.friends.push(sender._id)
    }

    if (!sender.friends.includes(receiver._id)) {
      sender.friends.push(receiver._id)
    }

    receiver.receivedRequests = receiver.receivedRequests.filter(
      requestId => !requestId.equals(sender._id)
    )

    sender.sentRequests = sender.sentRequests.filter(
      requestId => !requestId.equals(receiver._id)
    )

    receiver.sentRequests = receiver.sentRequests.filter(
      requestId => !requestId.equals(sender._id)
    )

    sender.receivedRequests = sender.receivedRequests.filter(
      requestId => !requestId.equals(receiver._id)
    )

    await receiver.save()
    await sender.save()

    return res.status(200).json({
      message: `${receiver.id}님이 ${sender.id}님의 팔로우 신청을 수락했습니다.`,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      message: "팔로우 신청 수락 실패",
    })
  }
}
// 팔로우 신청 거절
export const rejectFollowRequest = async (req, res) => {
  try {
    const user = req.user
    const { senderId } = req.body

    const sender = await User.findOne({
      id: senderId,
    })

    if (!sender) {
      return res.status(404).json({
        message: "신청자를 찾을 수 없습니다.",
      })
    }

    const hasRequest = user.receivedRequests.includes(sender._id)

    if (!hasRequest) {
      return res.status(400).json({
        message: "거절할 팔로우 신청이 존재하지 않습니다.",
      })
    }

    user.receivedRequests = user.receivedRequests.filter(
      requestId => !requestId.equals(sender._id)
    )

    sender.sentRequests = sender.sentRequests.filter(
      requestId => !requestId.equals(user._id)
    )

    await user.save()
    await sender.save()

    return res.status(200).json({
      message: `${user.id}님이 ${sender.id}님의 팔로우 신청을 거절했습니다.`,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      message: "팔로우 신청 거절 실패",
    })
  }
}

// 친구 목록 조회
export const getFriends = async (req, res) => {
  try {
    const user = req.user

    const friends = await User.find({
      _id: {
        $in: user.friends,
      },
    }).select("-password")

    return res.status(200).json({
      friends,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      message: "친구 목록 조회 실패",
    })
  }
}

// 친구 삭제
export const deleteFriend = async (req, res) => {
  try {
    const user = req.user
    const { friendId } = req.body

    const friend = await User.findOne({
      id: friendId,
    })

    if (!friend) {
      return res.status(404).json({
        message: "친구를 찾을 수 없습니다.",
      })
    }

    const isFriend = user.friends.includes(friend._id)

    if (!isFriend) {
      return res.status(400).json({
        message: `${friend.id}님은 현재 친구가 아닙니다.`,
      })
    }

    user.friends = user.friends.filter(
      userFriendId => !userFriendId.equals(friend._id)
    )

    friend.friends = friend.friends.filter(
      friendUserId => !friendUserId.equals(user._id)
    )

    await user.save()
    await friend.save()

    return res.status(200).json({
      message: `${user.id}님이 ${friend.id}님을 친구 목록에서 삭제했습니다.`,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      message: "친구 삭제 실패",
    })
  }
}

// 로그인한 사용자의 프로필 조회
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password")

    if (!user) {
      return res.status(404).json({
        message: "사용자를 찾을 수 없습니다."
      })
    }

    return res.status(200).json({
      user
    })
  } catch (error) {
    console.error("프로필 조회 오류:", error)

    return res.status(500).json({
      message: "프로필 조회 중 오류가 발생했습니다."
    })
  }
}


// 로그인한 사용자의 프로필 수정
export const updateMyProfile = async (req, res) => {
  try {
    const updateData = {}

    if (req.body.birth !== undefined) {
      updateData.birth = req.body.birth
    }

    if (req.body.name !== undefined) {
      const name = req.body.name.trim()

      if (!name) {
        return res.status(400).json({
          message: "이름을 입력해주세요."
        })
      }

      updateData.name = name
    }



    if (req.body.intro !== undefined) {
      updateData.intro = req.body.intro.trim()
    }

    if (req.file) {
      updateData.profileImage = `/uploads/${req.file.filename}`
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "수정할 프로필 정보가 없습니다."
      })
    }

    updateData.profileCompleted = true

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: updateData
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password")

    if (!user) {
      return res.status(404).json({
        message: "사용자를 찾을 수 없습니다."
      })
    }

    return res.status(200).json({
      message: "프로필이 수정되었습니다.",
      user
    })
  } catch (error) {
    console.error("프로필 수정 오류:", error)

    return res.status(500).json({
      message: "프로필 수정 중 오류가 발생했습니다."
    })
  }
}
