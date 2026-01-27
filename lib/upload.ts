export const uploadFile = async (
  file: File,
  bucket: "avatars" | "files" | "screenshots",
  filename?: string
) => {
  console.warn("Upload disabled in local mode");
  return {
    url: URL.createObjectURL(file), // Helper for local preview if needed
    type: file.type,
  };
};
