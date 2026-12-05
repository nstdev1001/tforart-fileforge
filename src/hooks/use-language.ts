import { useEffect } from "react";

import { useAppStore } from "@/store/app-store";

export function useLanguage() {
  const language = useAppStore((state) => state.language);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
}
