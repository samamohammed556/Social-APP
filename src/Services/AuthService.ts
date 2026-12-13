import axios from "axios";
import { BASE_URL, ENDPOINTS } from "../Config/endpoints";
import type { LoginFormValues, RegisterFormValues } from "../Schemas/auth.schema";

export async function SendRegisterData(userData: RegisterFormValues) {
  try {
    let { data } = await axios.post<{ message?: string }>(
      BASE_URL + ENDPOINTS.SIGNUP,
      userData,
    );
    return data;
  } catch (err) {
    throw err;
  }
}

export async function SendLoginData(userData: LoginFormValues) {
  try {
    let body = userData.identifier.includes("@")
      ? { email: userData.identifier, password: userData.password }
      : { username: userData.identifier, password: userData.password };
    let { data } = await axios.post<{
      message?: string;
      token?: string;
      user?: {
        name?: string;
        username?: string;
        photo?: string;
      };
      data?: {
        token?: string;
        user?: {
          name?: string;
          username?: string;
          photo?: string;
        };
      };
    }>(BASE_URL + ENDPOINTS.SIGNIN, body);
    return data;
  } catch (err) {
    throw err;
  }
}
