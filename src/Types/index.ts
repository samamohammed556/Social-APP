export interface PostUser {
  _id?: string;
  id?: string;
  name?: string;
  username?: string;
  email?: string;
  photo?: string;
  cover?: string;
  isFollowing?: boolean;
  followersCount?: number;
  followingCount?: number;
  bookmarksCount?: number;
  followers?: string[];
  following?: string[];
  bookmarks?: string[];
}

export interface CommentUser {
  id?: string;
  name: string;
  username: string;
  photo: string;
}

export interface Reply {
  id: string;
  content: string;
  createdAt: string;
  user: CommentUser;
}

export interface Comment {
  id: string;
  content: string;
  image?: string;
  createdAt: string;
  likesCount: number;
  isLiked: boolean;
  repliesCount: number;
  user: CommentUser;
}

export interface RawComment {
  _id?: string;
  id?: string;
  content?: string;
  body?: string;
  image?: string;
  createdAt?: string;
  commentCreator?: PostUser;
  user?: PostUser;
  likesCount?: number;
  likes?: string[];
  isLiked?: boolean;
  repliesCount?: number;
  replies?: RawComment[];
}

export interface Post {
  _id?: string;
  id?: string;
  body?: string;
  image?: string;
  privacy?: string;
  createdAt?: string;
  user?: PostUser;
  likesCount?: number;
  sharesCount?: number;
  commentsCount?: number;
  likes?: string[];
  shares?: string[];
  comments?: RawComment[];
  topComment?: RawComment | null;
  isShare?: boolean;
  sharedPost?: Post | null;
  bookmarked?: boolean;
  isBookmarked?: boolean;
}

export interface FeedApiResponse {
  message?: string;
  posts?: Post[];
  data?:
    | Post[]
    | {
        posts?: Post[];
      };
}

export interface SinglePostApiResponse {
  message?: string;
  post?: Post;
  data?: Post & {
    post?: Post;
  };
}

export interface CommentsApiResponse {
  message?: string;
  comments?: RawComment[];
  total?: number;
  data?: {
    comments?: RawComment[];
    total?: number;
  };
  meta?: {
    pagination?: {
      total?: number;
    };
  };
}

export interface CreateCommentApiResponse {
  message?: string;
  comment?: RawComment;
  data?: RawComment & {
    comment?: RawComment;
  };
}

export interface RepliesApiResponse {
  message?: string;
  replies?: RawComment[];
  data?: {
    replies?: RawComment[];
  };
}

export interface CreateReplyApiResponse {
  message?: string;
  reply?: RawComment;
  data?: RawComment & {
    reply?: RawComment;
  };
}

export interface ProfileApiResponse {
  message?: string;
  isFollowing?: boolean;
  following?: boolean;
  user?: PostUser;
  data?: PostUser & {
    isFollowing?: boolean;
    following?: boolean;
    user?: PostUser;
  };
}

export interface SuggestionApiItem {
  _id?: string;
  id?: string;
  name?: string;
  username?: string;
  photo?: string;
  followersCount?: number;
  followers?: string[];
}

export interface SuggestionsApiResponse {
  message?: string;
  suggestions?: SuggestionApiItem[];
  users?: SuggestionApiItem[];
  data?: {
    suggestions?: SuggestionApiItem[];
    users?: SuggestionApiItem[];
  };
}

export interface UnreadCountApiResponse {
  message?: string;
  unreadCount?: number;
  count?: number;
  data?: {
    unreadCount?: number;
    count?: number;
  };
}

export interface FollowApiResponse {
  message?: string;
  following?: boolean;
  data?: {
    following?: boolean;
  };
}

export interface ShareApiResponse {
  message?: string;
  post?: Post;
  data?: Post & {
    post?: Post;
  };
}

export interface SavedPostsApiResponse {
  message?: string;
  posts?: Post[];
  bookmarks?: Post[];
  data?: {
    posts?: Post[];
    bookmarks?: Post[];
  };
}

export interface ChangePasswordPayload {
  password: string;
  newPassword: string;
}

export interface ChangePasswordApiResponse {
  message?: string;
  token?: string;
  data?: {
    token?: string;
  };
}

export interface UploadPhotoApiResponse {
  message?: string;
  photo?: string;
  user?: PostUser;
  data?: {
    photo?: string;
    user?: PostUser;
  };
}

export interface NotificationEntity {
  _id?: string;
  id?: string;
  body?: string;
  content?: string;
  name?: string;
}

export interface NotificationItem {
  _id?: string;
  id?: string;
  type?: string;
  entityType?: string;
  entityId?: string;
  entity?: NotificationEntity;
  post?: string | NotificationEntity;
  actor?: PostUser;
  sender?: PostUser;
  from?: PostUser;
  user?: PostUser;
  isRead?: boolean;
  read?: boolean;
  createdAt?: string;
}

export interface NotificationsApiResponse {
  message?: string;
  notifications?: NotificationItem[];
  data?:
    | NotificationItem[]
    | {
        notifications?: NotificationItem[];
      };
  meta?: {
    pagination?: {
      total?: number;
      nextPage?: number | null;
    };
  };
}
