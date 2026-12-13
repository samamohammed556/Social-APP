import axios from "axios";
import { BASE_URL, ENDPOINTS } from "../Config/endpoints";
import type { NotificationsApiResponse } from "../Types";

export async function GetNotifications(
  unread: boolean = false,
  page: number = 1,
  limit: number = 10,
) {
  try {
    let { data } = await axios.get<NotificationsApiResponse>(
      BASE_URL + ENDPOINTS.NOTIFICATIONS,
      {
        params: unread ? { unread: true, page, limit } : { page, limit },
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      },
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function MarkNotificationAsRead(notificationId: string) {
  try {
    let { data } = await axios.patch<{ message?: string }>(
      BASE_URL + ENDPOINTS.NOTIFICATION_READ(notificationId),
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

export async function MarkAllNotificationsAsRead() {
  try {
    let { data } = await axios.patch<{ message?: string }>(
      BASE_URL + ENDPOINTS.NOTIFICATIONS_READ_ALL,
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
