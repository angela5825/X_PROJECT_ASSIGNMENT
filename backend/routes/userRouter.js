import express from "express"

import upload from "../uploads/upload.js"
import { isAuth } from "../middleware/auth.js"

import {
  signup,
  updateProfile,
  login,
} from "../controllers/authController.js"

import {
  getUsers,
  searchUsers,
  sendFollowRequest,
  getReceivedRequests,
  getSentRequests,
  acceptFollowRequest,
  rejectFollowRequest,
  getFriends,
  deleteFriend,
  getMyProfile,
  updateMyProfile
} from "../controllers/userController.js"

const router = express.Router()

// 회원가입 및 로그인
router.post("/signup", signup)

// 내 프로필 조회
router.get(
  "/me",
  isAuth,
  getMyProfile
)


// 내 프로필 수정
router.patch(
  "/me/profile",
  isAuth,
  upload.single("profileImage"),
  updateMyProfile
)


router.put(
  "/profile/:userId",
  upload.single("profileImage"),
  updateProfile
)


router.post("/login", login)

// 사용자 조회
router.get("/", getUsers)
router.get("/search", searchUsers)

// 팔로우 신청
router.post("/follow-request", isAuth, sendFollowRequest)
router.get("/follow-requests", isAuth, getReceivedRequests)
router.get("/sent-requests", isAuth, getSentRequests)
router.post("/follow-accept", isAuth, acceptFollowRequest)
router.delete("/follow-request", isAuth, rejectFollowRequest)

// 친구
router.get("/friends", isAuth, getFriends)
router.delete("/friends", isAuth, deleteFriend)

export default router