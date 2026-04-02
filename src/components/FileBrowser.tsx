"use client";

import React, { useState, useRef } from "react";
import { SftpFile } from "@/types/sftp";
import { useFileSystem } from "@/hooks/useFileSystem";
import { Breadcrumbs } from "./Breadcrumbs";
import { DirectoryTree } from "./DirectoryTree";
import { FileList } from "./FileList";
import { PreviewPanel } from "./PreviewPanel";
import { UploadProgress } from "./UploadProgress";

interface FileBrowserProps {
  initialFiles: SftpFile[];
  initialPath: string;
}

export function FileBrowser({ initialFiles, initialPath }: FileBrowserProps) {
  const {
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
    refresh
  } = useFileSystem(initialPath, initialFiles);

  const [previewFile, setPreviewFile] = useState<SftpFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNavigate = (newPath: string) => {
    navigateTo(newPath);
    setPreviewFile(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadFile(file);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRename = async (oldName: string) => {
    const newName = prompt("Enter new name:", oldName);
    if (newName && newName !== oldName) {
      await renameResource(`${path}/${oldName}`, newName);
    }
  };

  const getFullPath = (name: string) => `${path}/${name}`.replace(/\/+/g, "/");

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <DirectoryTree 
        currentPath={path} 
        files={files} 
        onNavigate={handleNavigate} 
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between h-16 border-b px-6 bg-white dark:bg-black/50 sticky top-0 z-10">
          <div className="flex items-center space-x-4 overflow-hidden">
            <h1 className="text-xl font-bold hidden sm:block">SFTP Client</h1>
            <Breadcrumbs path={path} onNavigate={handleNavigate} />
          </div>
          
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => refresh()}
              className="p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
              title="Refresh"
            >
              🔄
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="h-10 px-4 bg-accent text-white rounded-md hover:bg-accent/80 transition-all font-semibold shadow shadow-accent/20 active:scale-95"
            >
              Upload File
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
            />
          </div>
        </header>

        {/* Status / Error Bar */}
        {error && (
          <div className="bg-red-50 dark:bg-red-950/30 text-red-600 px-6 py-2 text-sm border-b animate-in fade-in slide-in-from-top-4 duration-300">
            Error: {error}
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 relative overflow-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full space-y-4">
              <div className="w-12 h-12 border-4 border-t-accent border-slate-200 rounded-full animate-spin"></div>
              <p className="text-muted-foreground animate-pulse font-medium">Fetching directory contents...</p>
            </div>
          ) : (
            <FileList 
              files={files}
              onNavigate={(name) => handleNavigate(`${path}/${name}`.replace(/\/+/g, "/"))}
              onDownload={(name) => downloadFile(getFullPath(name))}
              onDelete={(name) => deleteResource(getFullPath(name))}
              onRename={handleRename}
              onPreview={setPreviewFile}
            />
          )}
        </div>
      </div>

      {/* Overlays */}
      <PreviewPanel 
        file={previewFile}
        path={previewFile ? getFullPath(previewFile.name) : ""}
        onClose={() => setPreviewFile(null)}
        onDownload={(fullPath) => downloadFile(fullPath)}
      />
      <UploadProgress progress={uploadProgress} />
    </div>
  );
}
