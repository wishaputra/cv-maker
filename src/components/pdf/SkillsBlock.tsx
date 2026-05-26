import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { SkillsData } from "@/types/cv";
import { SectionHeading } from "./SectionHeading";

const styles = StyleSheet.create({
  container: {
    marginBottom: 2,
  },
  row: {
    flexDirection: "row",
    marginBottom: 2,
  },
  categoryName: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
  },
  categoryValue: {
    fontSize: 10,
    fontFamily: "Helvetica",
  },
});

interface SkillsBlockProps {
  data: SkillsData;
}

const categories: { key: keyof SkillsData; label: string }[] = [
  { key: "languages", label: "Languages" },
  { key: "frameworksAndLibraries", label: "Frameworks & Libraries" },
  { key: "mobileAndRealtime", label: "Mobile & Real-time" },
  { key: "databaseAndBackend", label: "Database & Backend" },
  { key: "toolsAndWorkflow", label: "Tools & Workflow" },
];

export function SkillsBlock({ data }: SkillsBlockProps) {
  return (
    <View style={styles.container}>
      <SectionHeading>TECHNICAL SKILLS</SectionHeading>
      {categories.map(({ key, label }) => {
        const value = data[key]?.trim();
        if (!value) return null;
        return (
          <View key={key} style={styles.row}>
            <Text style={styles.categoryName}>{label}: </Text>
            <Text style={styles.categoryValue}>{value}</Text>
          </View>
        );
      })}
    </View>
  );
}
