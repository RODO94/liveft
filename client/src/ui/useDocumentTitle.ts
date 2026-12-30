import { useEffect } from "react";

// Every screen names itself in the tab title, the same way (CORE-09, KEY-10).
export const useDocumentTitle = (title: string): void => {
  useEffect(() => {
    document.title = `${title} – Liveft`;
  }, [title]);
};
