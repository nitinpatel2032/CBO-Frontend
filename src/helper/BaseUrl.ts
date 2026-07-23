import { env } from "../config/env";

const BACKEND_URL = env.BACKEND_URL;
const FRONTEND_URL = window.location.origin;

export { BACKEND_URL, FRONTEND_URL };
