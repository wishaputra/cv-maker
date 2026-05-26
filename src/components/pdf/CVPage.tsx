import { Page, StyleSheet } from "@react-pdf/renderer";
import { ReactNode } from "react";

const styles = StyleSheet.create({
  page: {
    paddingTop: 30,
    paddingBottom: 30,
    paddingLeft: 30,
    paddingRight: 30,
    fontFamily: "Helvetica",
    fontSize: 10,
  },
});

interface CVPageProps {
  children: ReactNode;
}

export function CVPage({ children }: CVPageProps) {
  return (
    <Page size="A4" style={styles.page}>
      {children}
    </Page>
  );
}
