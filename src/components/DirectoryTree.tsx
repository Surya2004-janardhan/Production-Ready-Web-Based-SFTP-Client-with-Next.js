import React from "react";
import { SftpFile } from "@/types/sftp";

interface DirectoryTreeProps {
  currentPath: string;
  files: SftpFile[];
  onNavigate: (path: string) => void;
}

export function DirectoryTree({ currentPath, files, onNavigate }: DirectoryTreeProps) {
  const folders = files.filter(f => f.type === "d");

  return (
    <aside 
      className="hidden md:flex flex-col w-64 bg-slate-50 dark:bg-zinc-950 border-r p-4 overflow-y-auto" 
      data-test-id="directory-tree"
    >
      <div className="mb-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 px-2">Folders</h2>
        <div className="space-y-1">
          <button
            onClick={() => onNavigate(currentPath.substring(0, currentPath.lastIndexOf("/")) || "/")}
            className="w-full flex items-center px-2 py-1.5 text-sm rounded-md hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors"
          >
            <span className="mr-2">📁</span>
            <span className="truncate">.. (Parent)</span>
          </button>
          {folders.map(folder => (
            <button
              key={folder.name}
              onClick={() => onNavigate(`${currentPath}/${folder.name}`.replace(/\/+/g, "/"))}
              className="w-full flex items-center px-2 py-1.5 text-sm rounded-md hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors"
            >
              <span className="mr-2">📂</span>
              <span className="truncate">{folder.name}</span>
            </button>
          ))}
          {folders.length === 0 && (
            <p className="px-2 text-xs text-muted-foreground italic mt-4">No subdirectories found</p>
          )}
        </div>
      </div>
    </aside>
  );
}
