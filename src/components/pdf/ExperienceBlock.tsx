import { View, Text, StyleSheet } from "@react-pdf/renderer";
import { WorkExperience } from "@/types/cv";
import { SectionHeading } from "./SectionHeading";

const styles = StyleSheet.create({
  entry: {
    marginBottom: 6,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  titleCompany: {
    flexDirection: "row",
    flexShrink: 1,
  },
  jobTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
  },
  company: {
    fontSize: 10,
    fontFamily: "Helvetica",
  },
  dates: {
    fontSize: 10,
    fontFamily: "Helvetica",
    textAlign: "right",
  },
  location: {
    fontSize: 9,
    fontFamily: "Helvetica",
    color: "#444444",
    marginTop: 1,
  },
  bullet: {
    fontSize: 10,
    fontFamily: "Helvetica",
    marginLeft: 12,
    marginTop: 2,
  },
});

function hasContent(entry: WorkExperience): boolean {
  return (
    entry.company.trim() !== "" ||
    entry.jobTitle.trim() !== "" ||
    entry.startDate.trim() !== "" ||
    entry.endDate.trim() !== "" ||
    entry.location.trim() !== "" ||
    entry.bullets.some((b) => b.trim() !== "")
  );
}

interface ExperienceBlockProps {
  data: WorkExperience[];
}

export function ExperienceBlock({ data }: ExperienceBlockProps) {
  const entries = data.filter(hasContent);

  if (entries.length === 0) {
    return null;
  }

  return (
    <View>
      <SectionHeading>WORK EXPERIENCE</SectionHeading>
      {entries.map((entry) => (
        <View key={entry.id} style={styles.entry}>
          <View style={styles.headerRow}>
            <View style={styles.titleCompany}>
              <Text style={styles.jobTitle}>{entry.jobTitle}</Text>
              {entry.jobTitle && entry.company ? (
                <Text style={styles.company}> | {entry.company}</Text>
              ) : (
                <Text style={styles.company}>{entry.company}</Text>
              )}
            </View>
            {(entry.startDate || entry.endDate) && (
              <Text style={styles.dates}>
                {entry.startDate}
                {entry.startDate && entry.endDate ? " – " : ""}
                {entry.endDate}
              </Text>
            )}
          </View>
          {entry.location.trim() !== "" && (
            <Text style={styles.location}>{entry.location}</Text>
          )}
          {entry.bullets
            .filter((b) => b.trim() !== "")
            .map((bullet, idx) => (
              <Text key={idx} style={styles.bullet}>
                • {bullet}
              </Text>
            ))}
        </View>
      ))}
    </View>
  );
}
