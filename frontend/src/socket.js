import { io } from "socket.io-client"

const socket = io("https://commit-meanwhile-hung-anything.trycloudflare.com", {
    autoConnect: false,
})

export default socket