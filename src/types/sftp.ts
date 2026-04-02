export interface SftpFile {
  name: string;
  type: "d" | "-" | "l";
  size: number;
  modifyTime: number;
  rights: {
    user: string;
    group: string;
    other: string;
  };
}

export interface SftpCredentials {
  host: string;
  port: number;
  username: string;
  password?: string;
}
