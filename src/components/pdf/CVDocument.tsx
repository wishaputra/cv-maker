import { Document } from "@react-pdf/renderer";
import { ReactNode } from "react";

interface CVDocumentProps {
  children: ReactNode;
}

export function CVDocument({ children }: CVDocumentProps) {
  return <Document>{children}</Document>;
}
