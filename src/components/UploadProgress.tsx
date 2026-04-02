import React from "react";

interface UploadProgressProps {
  progress: number | null;
}

export function UploadProgress({ progress }: UploadProgressProps) {
  if (progress === null) return null;

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-t p-4 flex flex-col items-center justify-center animate-in slide-in-from-bottom"
    >
      <div className="w-full max-w-lg mb-2 flex justify-between text-xs font-medium uppercase tracking-wider text-muted-foreground">
        <span>Uploading to SFTP...</span>
        <span>{progress}%</span>
      </div>
      <div 
        className="w-full max-w-lg h-2 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden"
        data-test-id="upload-progress-bar"
      >
        <div 
          className="h-full bg-accent transition-all duration-300 ease-out shadow-lg"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
