import jwt from 'jsonwebtoken'
import User from '../models/Users.js'

// 소켓 인증 미들웨어
// 사용자가 소켓 연결 시도할때, 
export const socketAuth = async (socket, next) => {
    try {
        let token = socket.handshake.auth?.token

        if (token?.startsWith("Bearer ")) {
            token = token.split(" ")[1]
        }
        if (!token) {
            return next(new Error("소켓 인증 토큰이 제공되지 않았습니다."))
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const user = await User.findById(decoded.userId)

        if (!user) {
            return next(new Error("사용자를 찾을 수 없습니다."))
        }

        // 소켓 객체에 사용자 정보를 저장
        socket.user = user
        return next()
    } catch (error) {
        console.error("소켓 인증 오류:", error)
        return next(new Error("소켓 인증에 실패했습니다."))
    }   

}