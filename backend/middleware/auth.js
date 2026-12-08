import jwt from 'jsonwebtoken'
import Users from '../models/Users.js'

const AUTH_ERROR = { message: "인증에러" }

export const isAuth = async (req, res, next) => {
  try {

    const authHeader = req.get("Authorization")
    // console.log("authHeader:", authHeader)

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log('헤더 에러')
      return res.status(401).json(AUTH_ERROR)
    }

    const token = authHeader.split(" ")[1]
    // console.log("토큰:", token)

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    // console.log("디코딩된 토큰:", decoded)

    const user = await Users.findById(decoded.userId)
    // console.log("사용자:", user)

    if (!user) {
      return res.status(401).json({
        message: "해당 토큰을 가진 사용자 없음"
      })
    }

    // 다음 라우터에서 로그인한 사용자 정보를 사용할 수 있게 저장

    req.user = user
    req.token = token
    next()


  } catch (error) {
    console.error("오류 발생:", error)
    return res.status(401).json({
      message: "인증에러"
    })
  }
}

// 컨트롤러에서 req.user를 통해 로그인한 사용자 정보에 접근 가능
// req.user.id : 로그인한 사용자의 ID
// req.user._id : 로그인한 사용자의 MongoDB ObjectId

