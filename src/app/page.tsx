import { FileBrowser } from "@/components/FileBrowser";
import { sftpService } from "@/lib/sftp";
import { SftpFile } from "@/types/sftp";
import { Suspense } from "react";

const BASE_DIR = "/upload";

async function getInitialFiles(path: string): Promise<SftpFile[]> {
  try {
    return await sftpService.list(path);
  } catch (error) {
    console.error("Initial fetch error:", error);
    return [];
  }
}

export default async function Home() {
  const initialFiles = await getInitialFiles(BASE_DIR);

  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-300">
      <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading SFTP Client...</div>}>
        <FileBrowser initialFiles={initialFiles} initialPath={BASE_DIR} />
      </Suspense>
    </main>
  );
}
