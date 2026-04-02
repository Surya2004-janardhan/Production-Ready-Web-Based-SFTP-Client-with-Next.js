import { useState, useCallback, useEffect } from "react";
import { SftpFile } from "@/types/sftp";

export function useFileSystem(initialPath: string, initialFiles: SftpFile[]) {
  const [path, setPath] = useState(initialPath);
  const [files, setFiles] = useState<SftpFile[]>(initialFiles);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchFiles = useCallback(async (targetPath: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/sftp/list?path=${encodeURIComponent(targetPath)}`);
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to fetch files");
      }
      const data = await response.json();
      setFiles(data);
      setPath(targetPath);
    } catch (err: any) {
      setError(err.message);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const navigateTo = (newPath: string) => {
    fetchFiles(newPath);
  };

  const uploadFile = async (file: File) => {
    setUploadProgress(0);
    setError(null);

    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("path", path);
    formData.append("file", file);

    return new Promise<void>((resolve, reject) => {
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(progress);
        }
      });

      xhr.onreadystatechange = () => {
        if (xhr.readyState === XMLHttpRequest.DONE) {
          setUploadProgress(null);
          if (xhr.status === 201) {
            fetchFiles(path); // Refresh list
            resolve();
          } else {
            const response = JSON.parse(xhr.responseText || "{}");
            setError(response.error || "Upload failed");
            reject(new Error(response.error || "Upload failed"));
          }
        }
      };

      xhr.open("POST", "/api/sftp/upload");
      xhr.send(formData);
    });
  };

  const downloadFile = async (filePath: string) => {
    try {
      const response = await fetch(`/api/sftp/download?path=${encodeURIComponent(filePath)}`);
      if (!response.ok) throw new Error("Download failed");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filePath.split("/").pop() || "file";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const deleteResource = async (resourcePath: string) => {
    if (!confirm(`Are you sure you want to delete ${resourcePath}?`)) return;
    
    try {
      const response = await fetch(`/api/sftp/delete?path=${encodeURIComponent(resourcePath)}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      fetchFiles(path); // Refresh
    } catch (err: any) {
      setError(err.message);
    }
  };

  const renameResource = async (fromPath: string, newName: string) => {
    const parent = fromPath.substring(0, fromPath.lastIndexOf("/"));
    const toPath = `${parent}/${newName}`.replace(/\/+/g, "/");
    
    try {
      const response = await fetch("/api/sftp/rename", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fromPath, toPath }),
      });
      if (!response.ok) throw new Error("Rename failed");
      fetchFiles(path); // Refresh
    } catch (err: any) {
      setError(err.message);
    }
  };

  return {
    path,
    files,
    isLoading,
    uploadProgress,
    error,
    navigateTo,
    uploadFile,
    downloadFile,
    deleteResource,
    renameResource,
    refresh: () => fetchFiles(path),
  };
}
