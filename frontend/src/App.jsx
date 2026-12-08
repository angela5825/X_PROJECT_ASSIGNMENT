import { Navigate, Route, Routes } from "react-router-dom"

import AppLayout from "./components/AppLayout"
import ProtectedRoute from "./components/ProtectedRoute"

import StyleGuide from "./pages/StyleGuide"
import SignupPage from "./pages/SignupPage"
import ProfilePage from "./pages/ProfilePage"
import LoginPage from "./pages/LoginPage"
import UserListPage from "./pages/UserListPage"
import FriendRequestsPage from "./pages/FriendRequestsPage"
import SentRequestsPage from "./pages/SentRequestsPage"
import FriendsPage from "./pages/FriendsPage"
import NotFoundPage from "./pages/NotFoundPage"
import ComingSoonPage from "./pages/ComingSoonPage"
import BoardPage from "./pages/BoardPage"
import PostDetailPage from "./pages/PostDetailPage"
import PostEditPage from "./pages/PostEditPage"
import MessagesPage from "./pages/MessagesPage"
import ChatRoomPage from "./pages/ChatRoomPage"
import MyProfilePage from "./pages/MyProfilePage"

function ProtectedPage({ children }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  )
}

function App() {
  const token = localStorage.getItem("token")

  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={token ? "/friends" : "/login"} replace />}
      />

      <Route path="/style-guide" element={<StyleGuide />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/profile/:userId" element={<ProfilePage />} />
      <Route path="/login" element={<LoginPage />} />


      <Route
        path="/board"
        element={
          <ProtectedPage>
            <BoardPage title="게시판" />
          </ProtectedPage>
        }
      />
      <Route
        path="/board/:postId"
        element={
          <ProtectedPage>
            <PostDetailPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/board/:postId/edit"
        element={
          <ProtectedPage>
            <PostEditPage />
          </ProtectedPage>
        }
      />

      <Route
        path="/my-profile"
        element={
          <ProtectedPage>
            <MyProfilePage title="프로필" />
          </ProtectedPage>
        }
      />
      <Route
        path="/messages"
        element={
          <ProtectedPage>
            <MessagesPage title="메시지" />
          </ProtectedPage>
        }
      />
      <Route
        path="/messages/:roomId"
        element={
          <ProtectedPage>
            <ChatRoomPage />
          </ProtectedPage>
        }
      />

      <Route
        path="/users"
        element={
          <ProtectedPage>
            <UserListPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/friend-requests"
        element={
          <ProtectedPage>
            <FriendRequestsPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/sent-requests"
        element={
          <ProtectedPage>
            <SentRequestsPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/friends"
        element={
          <ProtectedPage>
            <FriendsPage />
          </ProtectedPage>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
