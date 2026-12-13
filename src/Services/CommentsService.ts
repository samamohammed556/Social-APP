import axios from "axios";
import { BASE_URL, ENDPOINTS } from "../Config/endpoints";
import type {
  CommentsApiResponse,
  CreateCommentApiResponse,
  CreateReplyApiResponse,
  RepliesApiResponse,
} from "../Types";

export async function GetPostComments(
  postId: string,
  page: number,
  limit: number,
) {
  try {
    let { data } = await axios.get<CommentsApiResponse>(
      BASE_URL + ENDPOINTS.COMMENTS(postId),
      {
        params: { page, limit },
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function CreateComment(postId: string, formData: FormData) {
  try {
    let { data } = await axios.post<CreateCommentApiResponse>(
      BASE_URL + ENDPOINTS.COMMENTS(postId),
      formData,
      {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function LikeComment(postId: string, commentId: string) {
  try {
    let { data } = await axios.put<{ message?: string }>(
      BASE_URL + ENDPOINTS.COMMENT_LIKE(postId, commentId),
      {},
      {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function GetReplies(postId: string, commentId: string) {
  try {
    let { data } = await axios.get<RepliesApiResponse>(
      BASE_URL + ENDPOINTS.REPLIES(postId, commentId),
      {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function CreateReply(
  postId: string,
  commentId: string,
  content: string,
) {
  try {
    let { data } = await axios.post<CreateReplyApiResponse>(
      BASE_URL + ENDPOINTS.REPLIES(postId, commentId),
      { content },
      {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function UpdateComment(
  postId: string,
  commentId: string,
  formData: FormData,
) {
  try {
    let { data } = await axios.put<CreateCommentApiResponse>(
      BASE_URL + ENDPOINTS.COMMENT_BY_ID(postId, commentId),
      formData,
      {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function DeleteComment(postId: string, commentId: string) {
  try {
    let { data } = await axios.delete<{ message?: string }>(
      BASE_URL + ENDPOINTS.COMMENT_BY_ID(postId, commentId),
      {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}
