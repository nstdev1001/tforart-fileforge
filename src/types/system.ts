export interface DiskSpace {
  path: string;
  mountPoint: string;
  totalBytes: number;
  freeBytes: number;
}

export interface TempStorageUsage {
  files: number;
  bytes: number;
}

export interface TempCleanupResult {
  filesDeleted: number;
  bytesFreed: number;
  filesSkipped: number;
}

export interface DatabaseHealth {
  path: string;
  schemaVersion: number;
  status: string;
}

