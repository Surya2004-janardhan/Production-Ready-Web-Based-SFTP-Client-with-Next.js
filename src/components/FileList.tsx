import React from "react";
import { SftpFile } from "@/types/sftp";

interface FileListProps {
  files: SftpFile[];
  onNavigate: (path: string) => void;
  onDownload: (path: string) => void;
  onDelete: (path: string) => void;
  onRename: (path: string) => void;
  onPreview: (file: SftpFile) => void;
}

export function FileList({ files, onNavigate, onDownload, onDelete, onRename, onPreview }: FileListProps) {
  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDate = (milli: number) => {
    return new Date(milli).toLocaleString();
  };

  const sortedFiles = [...files].sort((a, b) => {
    if (a.type === b.type) return a.name.localeCompare(b.name);
    return a.type === "d" ? -1 : 1;
  });

  return (
    <div className="flex-1 overflow-y-auto p-6" data-test-id="file-list-view">
      <div className="grid grid-cols-1 gap-4">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b text-muted-foreground uppercase text-xs">
              <th className="py-2 text-left px-4">Name</th>
              <th className="py-2 text-left px-4">Size</th>
              <th className="py-2 text-left px-4">Modified</th>
              <th className="py-2 text-right px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedFiles.map(file => (
              <tr 
                key={file.name} 
                className="hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors group border-b last:border-0"
                data-test-id={file.type === "d" ? "dir-item" : "file-item"}
              >
                <td className="py-3 px-4 flex items-center">
                  <span className="mr-3 text-lg">{file.type === "d" ? "📂" : "📄"}</span>
                  {file.type === "d" ? (
                    <button 
                      onClick={() => onNavigate(file.name)} 
                      className="font-medium hover:text-accent truncate max-w-xs transition-colors"
                    >
                      {file.name}
                    </button>
                  ) : (
                    <span className="truncate max-w-xs">{file.name}</span>
                  )}
                </td>
                <td className="py-3 px-4 text-muted-foreground">
                  {file.type === "-" ? formatSize(file.size) : "--"}
                </td>
                <td className="py-3 px-4 text-muted-foreground">
                  {formatDate(file.modifyTime)}
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {file.type === "-" && (
                      <button 
                        onClick={() => onPreview(file)}
                        className="p-1 px-2 text-xs rounded hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors"
                      >
                        Preview
                      </button>
                    )}
                    {file.type === "-" && (
                      <button 
                        onClick={() => onDownload(file.name)}
                        className="p-1 px-2 text-xs rounded hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors"
                      >
                        Download
                      </button>
                    )}
                    <button 
                      onClick={() => onRename(file.name)}
                      className="p-1 px-2 text-xs rounded hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors"
                    >
                      Rename
                    </button>
                    <button 
                      onClick={() => onDelete(file.name)}
                      className="p-1 px-2 text-xs rounded hover:bg-slate-200 dark:hover:bg-zinc-700 text-red-500 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {sortedFiles.length === 0 && (
              <tr>
                <td colSpan={4} className="py-12 text-center text-muted-foreground italic">
                  No files or folders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
