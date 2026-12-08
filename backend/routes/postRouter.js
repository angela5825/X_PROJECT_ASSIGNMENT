import express from "express"
import mongoose, { mongo } from "mongoose"
import Post from "../models/Posts.js"
import multer from "multer"

import { storage, addDislike, addLike, deletePost, getPostOne, getPosts, updatePost, writePost } from "../controllers/postController.js"

const postRouter = express.Router()

const upload = multer({ storage })

// 전체 글 조회
postRouter.get("/", getPosts)

// 특정 글 조회
postRouter.get("/post/:id", getPostOne)

// 글 작성
postRouter.post("/post", upload.single("img"), writePost)

// 글 수정
postRouter.put("/post/:id", upload.single("img"), updatePost)

// 글 삭제
postRouter.delete("/post/:id", deletePost)

// 좋아요 증가
postRouter.post("/post/:id/likes", addLike)

// 싫어요 추가
postRouter.post("/post/:id/dislikes", addDislike)

export default postRouter