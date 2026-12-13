import axios from "axios";
import { BASE_URL, ENDPOINTS } from "../Config/endpoints";
import type {
  FeedApiResponse,
  Post,
  SavedPostsApiResponse,
  ShareApiResponse,
  SinglePostApiResponse,
} from "../Types";

export async function GetFeedData(only?: string, limit: number = 20) {
  try {
    let token = localStorage.getItem("token");
    let { data } = await axios.get<FeedApiResponse>(BASE_URL + ENDPOINTS.FEED, {
      params: { limit, ...(only ? { only } : {}) },
      headers: { Authorization: "Bearer " + token },
    });
    return data;
  } catch (err) {
    throw err;
  }
}

export async function GetUserPosts(userId: string, limit: number = 20) {
  try {
    let token = localStorage.getItem("token");
    let { data } = await axios.get<FeedApiResponse>(
      BASE_URL + ENDPOINTS.USER_POSTS(userId),
      {
        params: { limit },
        headers: { Authorization: "Bearer " + token },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function GetAllPosts(limit: number = 20) {
  try {
    let token = localStorage.getItem("token");
    let { data } = await axios.get<FeedApiResponse>(
      BASE_URL + ENDPOINTS.POSTS,
      {
        params: { page: 1, limit },
        headers: { Authorization: "Bearer " + token },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function SendPostData(formData: FormData) {
  try {
    let token = localStorage.getItem("token");
    let { data } = await axios.post<{ message?: string; post?: Post }>(
      BASE_URL + ENDPOINTS.POSTS,
      formData,
      {
        headers: { Authorization: "Bearer " + token },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function UpdatePostPrivacy(
  id: string,
  body: string,
  privacy: string,
) {
  let token = localStorage.getItem("token");
  let formData = new FormData();
  if (body) {
    formData.append("body", body);
  }
  formData.append("privacy", privacy);
  let { data } = await axios.put(
    BASE_URL + ENDPOINTS.POST_BY_ID(id),
    formData,
    {
      headers: { Authorization: "Bearer " + token },
    },
  );
  return data;
}

export async function GetSinglePost(id: string) {
  try {
    let token = localStorage.getItem("token");
    let { data } = await axios.get<SinglePostApiResponse>(
      BASE_URL + ENDPOINTS.POST_BY_ID(id),
      {
        headers: { Authorization: "Bearer " + token },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function SharePost(id: string, body: string) {
  try {
    let token = localStorage.getItem("token");
    let payload = body.trim() ? { body: body.trim() } : {};
    let { data } = await axios.post<ShareApiResponse>(
      BASE_URL + ENDPOINTS.SHARE(id),
      payload,
      {
        headers: { Authorization: "Bearer " + token },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function BookmarkPost(id: string) {
  try {
    let token = localStorage.getItem("token");
    let { data } = await axios.put<{ message?: string; bookmarked?: boolean }>(
      BASE_URL + ENDPOINTS.BOOKMARK(id),
      {},
      {
        headers: { Authorization: "Bearer " + token },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function GetSavedPosts() {
  try {
    let token = localStorage.getItem("token");
    let { data } = await axios.get<SavedPostsApiResponse>(
      BASE_URL + ENDPOINTS.BOOKMARKS,
      {
        headers: { Authorization: "Bearer " + token },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function UpdatePost(id: string, formData: FormData) {
  try {
    let token = localStorage.getItem("token");
    let { data } = await axios.put<SinglePostApiResponse>(
      BASE_URL + ENDPOINTS.POST_BY_ID(id),
      formData,
      {
        headers: { Authorization: "Bearer " + token },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function DeletePost(id: string) {
  try {
    let token = localStorage.getItem("token");
    let { data } = await axios.delete<{ message?: string }>(
      BASE_URL + ENDPOINTS.POST_BY_ID(id),
      {
        headers: { Authorization: "Bearer " + token },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}