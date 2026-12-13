export const BASE_URL = "https://route-posts.routemisr.com";

export const ENDPOINTS = {
  SIGNUP: "/users/signup",
  SIGNIN: "/users/signin",
  FEED: "/posts/feed",
  POSTS: "/posts",
  POST_BY_ID: (id: string) => "/posts/" + id,
  COMMENTS: (id: string) => "/posts/" + id + "/comments",
  COMMENT_BY_ID: (postId: string, commentId: string) =>
    "/posts/" + postId + "/comments/" + commentId,
  COMMENT_LIKE: (postId: string, commentId: string) =>
    "/posts/" + postId + "/comments/" + commentId + "/like",
  REPLIES: (postId: string, commentId: string) =>
    "/posts/" + postId + "/comments/" + commentId + "/replies",
  SHARE: (id: string) => "/posts/" + id + "/share",
  BOOKMARK: (id: string) => "/posts/" + id + "/bookmark",
  BOOKMARKS: "/users/bookmarks",
  USER_POSTS: (id: string) => "/users/" + id + "/posts",
  USER_PROFILE: (id: string) => "/users/" + id + "/profile",
  PROFILE: "/users/profile-data",
  CHANGE_PASSWORD: "/users/change-password",
  UPLOAD_PHOTO: "/users/upload-photo",
  SUGGESTIONS: "/users/suggestions",
  NOTIFICATIONS: "/notifications",
  NOTIFICATION_READ: (id: string) => "/notifications/" + id + "/read",
  NOTIFICATIONS_READ_ALL: "/notifications/read-all",
  UNREAD_COUNT: "/notifications/unread-count",
  FOLLOW: (id: string) => "/users/" + id + "/follow",
} as const;
