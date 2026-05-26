import { View, Text, StyleSheet } from "@react-pdf/renderer";
import { SectionHeading } from "./SectionHeading";

const styles = StyleSheet.create({
  text: {
    fontSize: 10,
    fontFamily: "Helvetica",
    lineHeight: 1.4,
  },
});

interface CertificationsBlockProps {
  certifications: string;
}

export function CertificationsBlock({
  certifications,
}: CertificationsBlockProps) {
  if (certifications.trim() === "") {
    return null;
  }

  return (
    <View>
      <SectionHeading>CERTIFICATIONS & ADDITIONAL INFORMATION</SectionHeading>
      <Text style={styles.text}>{certifications}</Text>
    </View>
  );
}
