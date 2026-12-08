import User from "../models/Users.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

// 회원가입
export const signup = async (req, res) => {
  try {
    const { name, id, password } = req.body

    if (!name || !id || !password) {
      return res.status(400).json({
        message: "모든 항목을 입력해주세요",
      })
    }

    const existUser = await User.findOne({ id })

    if (existUser) {
      return res.status(409).json({
        message: "이미 존재하는 아이디입니다.",
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newUser = new User({
      name,
      id,
      password: hashedPassword,
    })

    await newUser.save()

    return res.status(201).json({
      success: true,
      message: "회원가입 1단계 완료",
      userId: newUser._id,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      success: false,
      message: "회원가입 실패",
    })
  }
}

// 프로필 저장
export const updateProfile = async (req, res) => {
  try {
    const { userId } = req.params
    const { birth, intro } = req.body

    const user = await User.findById(userId)

    if (!user) {
      return res.status(404).json({
        message: "사용자를 찾을 수 없습니다.",
      })
    }

    if (req.file) {
      user.profileImage = `/uploads/${req.file.filename}`
    }

    user.birth = birth
    user.intro = intro
    user.profileCompleted = true

    await user.save()

    return res.status(200).json({
      success: true,
      message: "회원가입 완료",
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      success: false,
      message: "프로필 저장 실패",
    })
  }
}

// 로그인
export const login = async (req, res) => {
  try {
    const { id, password } = req.body

    if (!id || !password) {
      return res.status(400).json({
        success: false,
        message: "아이디와 비밀번호를 입력해주세요",
      })
    }

    const user = await User.findOne({ id })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "존재하지 않는 아이디입니다.",
      })
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "비밀번호가 일치하지 않습니다.",
      })
    }

    const token = jwt.sign(
      {
        userId: user._id,
        id: user.id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      }
    )

    return res.status(200).json({
      success: true,
      message: "로그인 성공",
      token,
      userId: user.id,
      mongoId: user._id,
      name: user.name,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      success: false,
      message: "로그인 실패",
    })
  }
}