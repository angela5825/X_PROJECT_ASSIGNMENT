import express from "express"
import dotenv from "dotenv"
import mongoose from "mongoose"
import { createServer } from "http"
import { Server } from "socket.io"
import cors from "cors"
import userRouter from "./routes/userRouter.js"
import postRouter from "./routes/postRouter.js"
import chatRouter from "./routes/chatRouter.js"
import { socketAuth } from "./middleware/socket.js"
import { registerChatSocket } from "./sockets/chatSocket.js"



//설정
dotenv.config()
const PORT = process.env.PORT || 5000
const MONGO_URI = process.env.MONGODB_URI
const app = express()
const server = createServer(app)
const io = new Server(server, {
    cors: {
        origin: ["https://timing-armor-aka-peers.trycloudflare.com"],
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
    }
})

app.use(cors({
    origin: ["https://timing-armor-aka-peers.trycloudflare.com"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}))
app.use(express.json())

app.get("/", (req, res) => {
    res.send("X Server BF서버가 정상 실행중.")
})
app.use("/api/users", userRouter)
app.use("/api/posts", postRouter)
//채팅관련 io
app.use("/api/chat", chatRouter)
app.set("io", io) // io 객체를 app에 저장하여 다른 모듈에서 접근 가능하도록 설정

io.use(socketAuth) // 소켓 인증 미들웨어 적용

io.on("connection", (socket) => {
    console.log("### LOG: Client Connected...", socket.id)

    registerChatSocket(io, socket) // 채팅 관련 소켓 이벤트 등록    

    socket.on("disconnect", () => {
        console.log("### LOG: Client Disconnected...", socket.id)
    })
})

const startServer = async () => {
    try {
        await mongoose.connect(MONGO_URI)
        console.log("### LOG: MongoDB Successfully Connected!")
        server.listen(PORT, () => {
            console.log("### LOG: X Server BF Server Running...")
        })
    } catch (err) {
        console.log("### ERROR: Server Failed!", err)
        process.exit(1)
    }
}

app.use("/uploads", express.static("uploads"))
startServer()
