"use server";

import { nanoid } from "nanoid";

export const createProjectAction = async (data: any) => {
  // Mock create - return a random ID and success
  return { success: true, id: nanoid() };
};
