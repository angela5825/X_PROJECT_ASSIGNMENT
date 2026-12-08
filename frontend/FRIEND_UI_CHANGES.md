# 친구 관리 UI 수정 내용

- `/friends`에서 아이디 검색, 전체 친구, 친구 목록, 받은 친구 요청을 한 화면에 표시
- 전체 친구 탭에서 보낸 요청은 `취소` 버튼 표시
- 친구 목록 탭에서 친구 삭제 가능
- 받은 요청에서 수락/거절 가능
- Navbar를 게시판 / 프로필 / 친구 / 메시지로 변경
- 기존 사용자 관리용 메뉴와 프로필 설정 메뉴 제거
- 게시판, 프로필, 메시지는 임시 안내 화면으로 연결

## 실행

```bash
npm install
npm run dev
```

## 참고

친구 요청 취소는 `DELETE /api/users/follow-request` 요청에 `{ receiverId }`를 전송하도록 작성했습니다.
백엔드에서 다른 필드명이나 별도 URL을 사용한다면 `src/pages/FriendsPage.jsx`의 `cancelRequest` 함수만 맞춰 수정하세요.
