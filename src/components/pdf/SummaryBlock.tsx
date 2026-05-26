import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { SectionHeading } from "./SectionHeading";

const styles = StyleSheet.create({
  container: {
    marginBottom: 2,
  },
  text: {
    fontSize: 10,
    fontFamily: "Helvetica",
    lineHeight: 1.4,
  },
});

interface SummaryBlockProps {
  summary: string;
}

export function SummaryBlock({ summary }: SummaryBlockProps) {
  return (
    <View style={styles.container}>
      <SectionHeading>PROFESSIONAL SUMMARY</SectionHeading>
      <Text style={styles.text}>{summary}</Text>
    </View>
  );
}
