import * as authService from "../services/auth/auth.service.js";
import {error} from "../utils/response.js"

export async function register(req, res, next) {
  try {
    const { email, name, password } = req.body;
    const result = await authService.register({ email, name, password });
    res.status(201).json(result);
  } catch (err) {
   error(res,err.message,500)

  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const ua = req.headers["user-agent"];
    const ip = req.ip;
    const result = await authService.login({ email, password, ua, ip });

    res.json(result);
  } catch (err) {error(res,err.message,500) }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refresh({ token: refreshToken });
    res.json(result);
  } catch (err) {error(res,err.message,500) }
}

export async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    const result = await authService.logout({ token: refreshToken });
    res.json(result);
  } catch (err) {error(res,err.message,500) }
}
