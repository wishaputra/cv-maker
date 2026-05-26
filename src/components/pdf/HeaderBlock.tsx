import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { HeaderData } from "@/types/cv";

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: 4,
  },
  fullName: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
    marginBottom: 4,
  },
  contactLine: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    marginBottom: 6,
  },
  contactItem: {
    fontSize: 10,
    fontFamily: "Helvetica",
  },
  divider: {
    fontSize: 10,
    fontFamily: "Helvetica",
    marginHorizontal: 4,
  },
  rule: {
    borderBottomWidth: 2,
    borderBottomColor: "#1a365d",
    borderBottomStyle: "solid",
    width: "100%",
  },
});

interface HeaderBlockProps {
  data: HeaderData;
}

export function HeaderBlock({ data }: HeaderBlockProps) {
  const contactItems: string[] = [
    data.location,
    data.phone,
    data.email,
    data.githubUrl,
    data.portfolioUrl,
  ].filter((item) => item.trim().length > 0);

  return (
    <View style={styles.container}>
      <Text style={styles.fullName}>{data.fullName}</Text>
      {contactItems.length > 0 && (
        <View style={styles.contactLine}>
          {contactItems.map((item, index) => (
            <View key={index} style={{ flexDirection: "row" }}>
              {index > 0 && <Text style={styles.divider}>•</Text>}
              <Text style={styles.contactItem}>{item}</Text>
            </View>
          ))}
        </View>
      )}
      <View style={styles.rule} />
    </View>
  );
}
