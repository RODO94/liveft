import { ReactNode, useEffect, useRef } from "react";
import { useDocumentTitle } from "../useDocumentTitle";
import styles from "./PageHeading.module.css";

// A page's h1. When the page opens, or its title changes, focus moves here
// and the document title changes, so screen reader and keyboard users start
// at the top of the new page (KEY-10).
export default function PageHeading({
  children,
  documentTitle,
  className,
}: {
  children: ReactNode;
  documentTitle: string;
  className?: string;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [documentTitle]);
  useDocumentTitle(documentTitle);
  return (
    <h1 ref={headingRef} tabIndex={-1} className={`${styles.heading} ${className ?? ""}`}>
      {children}
    </h1>
  );
}
