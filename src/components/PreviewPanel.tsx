import React, { useEffect, useState } from "react";
import { SftpFile } from "@/types/sftp";

interface PreviewPanelProps {
  file: SftpFile | null;
  path: string;
  onClose: () => void;
  onDownload: (path: string) => void;
}

export function PreviewPanel({ file, path, onClose, onDownload }: PreviewPanelProps) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();
    const isText = ["txt", "md", "json", "js", "ts", "css", "html"].includes(extension || "");

    if (isText) {
      setLoading(true);
      setError(null);
      fetch(`/api/sftp/download?path=${encodeURIComponent(path)}`)
        .then(res => res.text())
        .then(text => setContent(text))
        .catch(err => setError("Failed to load text content"))
        .finally(() => setLoading(false));
    } else {
      setContent(null);
    }
  }, [file, path]);

  if (!file) return null;

  const extension = file.name.split(".").pop()?.toLowerCase();
  const isImage = ["jpg", "jpeg", "png", "gif", "svg", "webp"].includes(extension || "");
  const isText = ["txt", "md", "json", "js", "ts", "css", "html"].includes(extension || "");

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-2xl h-full bg-background shadow-2xl flex flex-col p-6 animate-in slide-in-from-right duration-300" 
        data-test-id="preview-panel"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6 pb-4 border-b">
          <h2 className="text-xl font-bold truncate pr-8">{file.name}</h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-200 dark:hover:bg-zinc-800 rounded-full transition-colors flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-auto rounded-lg bg-slate-50 dark:bg-zinc-900 border p-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">Loading Preview...</div>
          ) : error ? (
            <div className="text-red-500 p-4">{error}</div>
          ) : isImage ? (
            <img 
              src={`/api/sftp/download?path=${encodeURIComponent(path)}`} 
              alt={file.name} 
              className="max-w-full h-auto mx-auto shadow-sm rounded border-2 border-white dark:border-zinc-800"
              data-test-id="preview-image"
            />
          ) : isText ? (
            <pre 
              className="font-mono text-sm whitespace-pre-wrap break-all p-2 text-foreground"
              data-test-id="preview-text"
            >
              {content}
            </pre>
          ) : (
            <div className="flex flex-col items-center justify-center h-full space-y-4" data-test-id="preview-unsupported">
              <div className="text-6xl mb-4 text-muted-foreground/30">📄</div>
              <p className="text-lg font-medium">Preview not available</p>
              <div className="text-sm text-muted-foreground space-y-1 text-center bg-background/50 p-4 rounded-lg w-full max-w-xs shadow-inner">
                <p>Size: {Math.round(file.size / 1024)} KB</p>
                <p>Type: {extension?.toUpperCase() || "Unknown"}</p>
                <p>Modified: {new Date(file.modifyTime).toLocaleDateString()}</p>
              </div>
              <button
                onClick={() => onDownload(path)}
                className="mt-4 px-6 py-2 bg-accent text-white rounded-full hover:bg-accent/80 transition-all font-semibold shadow-md active:scale-95"
              >
                Download File
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
