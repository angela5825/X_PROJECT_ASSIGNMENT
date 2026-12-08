import Post from "../models/Posts.js";
import multer from "multer"
import { Storage } from "@google-cloud/storage"
import path from "path"
import mongoose from "mongoose";

export const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, "uploads/")
    },
    filename(req, file, cb) {
        const ext = path.extname(file.originalname)
        cb(null, Date.now() + ext)
    }
})

export const getPosts = async (req, res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 })
        res.status(200).json(posts)
    } catch (err) {
        console.error("### ERROR: 전체글 조회 오류", err)
        res.status(500).json({ message: "전체 글 목록을 불러오지 못했습니다." })
    }
}

export const getPostOne = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.isValidObjectId(id)) { return res.status(400).json({ message: "올바르지 않은 게시글 ID 입니다." }) }
        const post = await Post.findByIdAndUpdate(id, { $inc: { viewCnt: 1 } }, { new: true })
        if (!post) return res.status(404).json({ message: "게시글을 찾을 수 없습니다" })
        res.status(200).json(post)
    } catch (err) {
        console.error("### ERROR: 글 상세 조회 오류", err)
        res.status(500).json({ message: "글 정보를 불러오지 못했습니다." })
    }
}

export const writePost = async (req, res) => {
    try {
        const { title, content, uid, hashtags } = req.body
        const img = req.file ? req.file.filename : null

        if (title.trim() === "" || content.trim() === "") return res.status(400).json({ message: "제목과 내용을 입력해주세요" })
        const post = await Post.create({
            title,
            content,
            imageUrl: img,
            uid,
            hashtags
        })
        res.status(201).json(post)
    } catch (err) {
        console.error("### ERROR: 글 등록 오류", err)
        res.status(400).json({ message: "글을 등록하지 못했습니다", error: err.message })
    }
}


export const updatePost = async (req, res) => {
    try {
        const { id } = req.params
        const { title, content, imageUrl, hashtags } = req.body
        const img = req.file ? req.file.filename : null

        if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "올바르지 않은 게시글 ID 입니다." })
        if (title.trim() === "" || content.trim() === "") return res.status(400).json({ message: "제목과 내용을 입력해주세요" })
        const updateData = { title, content, hashtags }
        if (img) updateData.imageUrl = img
        const updatePost = await Post.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
        if (!updatePost) return res.status(404).json({ message: "수정할 글을 찾을 수 없습니다." })
        res.status(200).json(updatePost)
    } catch (err) {
        console.error("###ERROR: ", err)
        res.status(400).json({ message: "글을 수정하지 못했습니다.", error: err.message })
    }
}

export const deletePost = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "올바르지 않은 게시글 ID 입니다." })
        const deletePost = await Post.findByIdAndDelete(id)
        if (!deletePost) return res.status(404).json({ message: "삭제할 글을 찾을 수 없습니다." })
        res.status(200).json({ message: "글이 삭제되었습니다.", post: deletePost })
    } catch (err) {
        console.error("### ERROR: 상품 삭제 오류", err)
        res.status(500).json({ message: "상품을 삭제하지 못했습니다." })
    }
}

export const addLike = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "올바르지 않은 게시글 ID 입니다." })
        }
        const post = await Post.findByIdAndUpdate(id, { $inc: { likes: 1 } }, { new: true })
        if (!post) return res.status(404).json({ message: "게시글을 찾을 수 없습니다." })
        // res.redirect(`/post/${id}`)
        res.status(200).json(post)
    } catch (err) {
        console.error("### ERROR: 좋아요 추가 오류", err);
        res.status(500).json({ message: "좋아요를 추가하지 못했습니다." })
    }
}

export const addDislike = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "올바르지 않은 게시글 ID 입니다." })
        }
        const post = await Post.findByIdAndUpdate(
            id, { $inc: { dislikes: 1 } }, { new: true });
        if (!post) return res.status(404).json({ message: "게시글을 찾을 수 없습니다." })
        // res.redirect(`/post/${id}`)
        res.status(200).json(post)
    } catch (err) {
        console.error("### ERROR: 싫어요 추가 오류", err);
        res.status(500).json({ message: "싫어요를 추가하지 못했습니다." })
    }
}