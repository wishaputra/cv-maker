import { View, Text, StyleSheet } from "@react-pdf/renderer";
import { Project } from "@/types/cv";
import { SectionHeading } from "./SectionHeading";

const styles = StyleSheet.create({
  entry: {
    marginBottom: 6,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  projectName: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
  },
  technologies: {
    fontSize: 10,
    fontFamily: "Helvetica-Oblique",
  },
  separator: {
    fontSize: 10,
    fontFamily: "Helvetica",
  },
  bullet: {
    fontSize: 10,
    fontFamily: "Helvetica",
    marginLeft: 12,
    marginTop: 2,
  },
});

function hasContent(entry: Project): boolean {
  return (
    entry.name.trim() !== "" ||
    entry.technologies.trim() !== "" ||
    entry.bullets.some((b) => b.trim() !== "")
  );
}

interface ProjectsBlockProps {
  data: Project[];
}

export function ProjectsBlock({ data }: ProjectsBlockProps) {
  const entries = data.filter(hasContent);

  if (entries.length === 0) {
    return null;
  }

  return (
    <View>
      <SectionHeading>PROJECTS</SectionHeading>
      {entries.map((entry) => (
        <View key={entry.id} style={styles.entry}>
          <View style={styles.headerRow}>
            <Text style={styles.projectName}>{entry.name}</Text>
            {entry.name && entry.technologies ? (
              <>
                <Text style={styles.separator}> — </Text>
                <Text style={styles.technologies}>{entry.technologies}</Text>
              </>
            ) : entry.technologies ? (
              <Text style={styles.technologies}>{entry.technologies}</Text>
            ) : null}
          </View>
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
