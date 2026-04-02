import { Client, SFTPWrapper } from "ssh2";
import { SftpFile } from "@/types/sftp";
import { Readable, Writable } from "stream";

class SftpService {
  private static instance: SftpService;
  private client: Client | null = null;
  private sftp: SFTPWrapper | null = null;
  private isConnecting: boolean = false;

  private constructor() {}

  public static getInstance(): SftpService {
    if (!SftpService.instance) {
      SftpService.instance = new SftpService();
    }
    return SftpService.instance;
  }

  private async connect(): Promise<SFTPWrapper> {
    if (this.sftp) return this.sftp;
    if (this.isConnecting) {
      return new Promise((resolve, reject) => {
        const check = setInterval(() => {
          if (this.sftp) {
            clearInterval(check);
            resolve(this.sftp);
          }
        }, 100);
      });
    }

    this.isConnecting = true;

    return new Promise((resolve, reject) => {
      const conn = new Client();
      conn
        .on("ready", () => {
          conn.sftp((err, sftp) => {
            if (err) {
              this.isConnecting = false;
              reject(err);
              return;
            }
            this.client = conn;
            this.sftp = sftp;
            this.isConnecting = false;
            resolve(sftp);
          });
        })
        .on("error", (err) => {
          this.isConnecting = false;
          this.cleanup();
          reject(err);
        })
        .on("end", () => this.cleanup())
        .on("close", () => this.cleanup())
        .connect({
          host: process.env.SFTP_HOST || "sftp",
          port: parseInt(process.env.SFTP_PORT || "22"),
          username: process.env.SFTP_USER || "testuser",
          password: process.env.SFTP_PASSWORD || "testpass",
        });
    });
  }

  private cleanup() {
    this.sftp = null;
    this.client = null;
    this.isConnecting = false;
  }

  public async list(path: string): Promise<SftpFile[]> {
    const sftp = await this.connect();
    return new Promise((resolve, reject) => {
      sftp.readdir(path, (err, list) => {
        if (err) return reject(err);
        
        const files: SftpFile[] = list.map((item) => {
          const mode = item.attrs.mode;
          let type: "d" | "-" | "l" = "-";
          if ((mode & 0o170000) === 0o040000) type = "d";
          else if ((mode & 0o170000) === 0o120000) type = "l";

          const rights = {
            user: this.parseMode(mode >> 6),
            group: this.parseMode(mode >> 3),
            other: this.parseMode(mode),
          };

          return {
            name: item.filename,
            type,
            size: item.attrs.size,
            modifyTime: item.attrs.mtime * 1000,
            rights,
          };
        });

        resolve(files);
      });
    });
  }

  private parseMode(mode: number): string {
    let rwx = "";
    rwx += (mode & 4) ? "r" : "-";
    rwx += (mode & 2) ? "w" : "-";
    rwx += (mode & 1) ? "x" : "-";
    return rwx;
  }

  public async getReadStream(path: string): Promise<Readable> {
    const sftp = await this.connect();
    return sftp.createReadStream(path);
  }

  public async getWriteStream(path: string): Promise<Writable> {
    const sftp = await this.connect();
    return sftp.createWriteStream(path);
  }

  public async delete(path: string): Promise<void> {
    const sftp = await this.connect();
    return new Promise((resolve, reject) => {
      sftp.stat(path, (err, stats) => {
        if (err) return reject(err);
        if (stats.isDirectory()) {
          sftp.rmdir(path, (err) => (err ? reject(err) : resolve()));
        } else {
          sftp.unlink(path, (err) => (err ? reject(err) : resolve()));
        }
      });
    });
  }

  public async rename(fromPath: string, toPath: string): Promise<void> {
    const sftp = await this.connect();
    return new Promise((resolve, reject) => {
      sftp.rename(fromPath, toPath, (err) => (err ? reject(err) : resolve()));
    });
  }

  public async getStats(path: string): Promise<any> {
    const sftp = await this.connect();
    return new Promise((resolve, reject) => {
      sftp.stat(path, (err, stats) => (err ? reject(err) : resolve(stats)));
    });
  }
}

export const sftpService = SftpService.getInstance();
