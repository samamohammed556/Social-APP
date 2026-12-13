import axios from "axios";
import { BASE_URL, ENDPOINTS } from "../Config/endpoints";
import type {
  ChangePasswordApiResponse,
  ChangePasswordPayload,
  FollowApiResponse,
  ProfileApiResponse,
  SuggestionsApiResponse,
  UnreadCountApiResponse,
  UploadPhotoApiResponse,
} from "../Types";

export async function GetProfileData() {
  try {
    let { data } = await axios.get<ProfileApiResponse>(
      BASE_URL + ENDPOINTS.PROFILE,
      {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function GetUserProfile(userId: string) {
  try {
    let { data } = await axios.get<ProfileApiResponse>(
      BASE_URL + ENDPOINTS.USER_PROFILE(userId),
      {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function GetSuggestions(page: number, limit: number) {
  try {
    let { data } = await axios.get<SuggestionsApiResponse>(
      BASE_URL + ENDPOINTS.SUGGESTIONS,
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

export async function GetUnreadCount() {
  try {
    let { data } = await axios.get<UnreadCountApiResponse>(
      BASE_URL + ENDPOINTS.UNREAD_COUNT,
      {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function FollowUser(userId: string) {
  try {
    let { data } = await axios.put<FollowApiResponse>(
      BASE_URL + ENDPOINTS.FOLLOW(userId),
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

export async function ChangePassword(payload: ChangePasswordPayload) {
  try {
    let { data } = await axios.patch<ChangePasswordApiResponse>(
      BASE_URL + ENDPOINTS.CHANGE_PASSWORD,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function UploadProfilePhoto(formData: FormData) {
  try {
    let { data } = await axios.put<UploadPhotoApiResponse>(
      BASE_URL + ENDPOINTS.UPLOAD_PHOTO,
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
