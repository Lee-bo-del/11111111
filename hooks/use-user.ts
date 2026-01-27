"use client";

// Mock User type locally since @supabase/supabase-js is removed
type User = {
  id: string;
  email?: string;
  user_metadata: {
    name?: string;
    [key: string]: any;
  };
};

export const useUser = (): User | null => {
  return {
    id: "local-user",
    email: "local@example.com",
    user_metadata: {
      name: "Local User",
    },
  };
};
