import { generate } from "otplib";
import { loadConfig } from "../config/index.js";

const config = loadConfig();
const secret = config.nobitex2FAsecurityCode;

export const generateCode = async () => {
  const token = await generate({ secret });
  return token;
};
