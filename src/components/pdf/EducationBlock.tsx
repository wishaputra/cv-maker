import { View, Text, StyleSheet } from "@react-pdf/renderer";
import { Education } from "@/types/cv";
import { SectionHeading } from "./SectionHeading";

const styles = StyleSheet.create({
  entry: {
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  degreeField: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
  },
  date: {
    fontSize: 10,
    textAlign: "right",
  },
  institution: {
    fontSize: 10,
    fontFamily: "Helvetica",
  },
});

interface EducationBlockProps {
  data: Education[];
}

function hasContent(entry: Education): boolean {
  return (
    entry.institution.trim() !== "" ||
    entry.degree.trim() !== "" ||
    entry.fieldOfStudy.trim() !== "" ||
    entry.graduationDate.trim() !== ""
  );
}

export function EducationBlock({ data }: EducationBlockProps) {
  const entries = data.filter(hasContent);

  if (entries.length === 0) {
    return null;
  }

  return (
    <View>
      <SectionHeading>EDUCATION</SectionHeading>
      {entries.map((entry) => {
        const degreeField = [entry.degree, entry.fieldOfStudy]
          .filter((s) => s.trim() !== "")
          .join(", ");

        return (
          <View key={entry.id} style={styles.entry}>
            <View style={styles.row}>
              <Text style={styles.degreeField}>{degreeField}</Text>
              <Text style={styles.date}>{entry.graduationDate}</Text>
            </View>
            {entry.institution.trim() !== "" && (
              <Text style={styles.institution}>{entry.institution}</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}
