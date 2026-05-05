import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type FileType = "pdf" | "word" | "excel" | "image" | "ppt" | "text";

export interface AppFile {
  id: string;
  name: string;
  type: FileType;
  size: string;
  createdAt: string;
  operation?: string;
  uri?: string;
}

interface FilesContextType {
  files: AppFile[];
  addFile: (file: Omit<AppFile, "id" | "createdAt">) => Promise<void>;
  removeFile: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
  recentCount: number;
}

const FilesContext = createContext<FilesContextType | null>(null);

const STORAGE_KEY = "@pdfoffice_files";

export function FilesProvider({ children }: { children: React.ReactNode }) {
  const [files, setFiles] = useState<AppFile[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setFiles(JSON.parse(stored));
        }
      } catch {}
    })();
  }, []);

  const persist = useCallback(async (updated: AppFile[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  }, []);

  const addFile = useCallback(
    async (file: Omit<AppFile, "id" | "createdAt">) => {
      const newFile: AppFile = {
        ...file,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
      };
      setFiles((prev) => {
        const updated = [newFile, ...prev].slice(0, 50);
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const removeFile = useCallback(
    async (id: string) => {
      setFiles((prev) => {
        const updated = prev.filter((f) => f.id !== id);
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const clearAll = useCallback(async () => {
    setFiles([]);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <FilesContext.Provider
      value={{ files, addFile, removeFile, clearAll, recentCount: files.length }}
    >
      {children}
    </FilesContext.Provider>
  );
}

export function useFiles() {
  const ctx = useContext(FilesContext);
  if (!ctx) throw new Error("useFiles must be used within FilesProvider");
  return ctx;
}
