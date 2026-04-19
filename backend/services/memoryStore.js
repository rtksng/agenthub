import mongoose from "mongoose";

export const memoryStore = {
  agents: new Map(),
  messages: new Map(),
  users: new Map(),
};

export function isDatabaseReady() {
  return mongoose.connection.readyState === 1;
}
