import { readFileSync } from "node:fs";
import path from "node:path";
import { Document, Font, Link, Page, Path, StyleSheet, Svg, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { type Badge, validBadges } from "@/content/badges";
import { CV_NAME, type Cv, type CvLine, currentRole, type Span } from "@/lib/cv";

// Tinos has the same letter widths as Times New Roman, so lines break like the Word original.
const font = (file: string) => path.join(process.cwd(), "src/assets/fonts", file);
Font.register({
  family: "Tinos",
  fonts: [
    { src: font("Tinos-Regular.ttf") },
    { src: font("Tinos-Bold.ttf"), fontWeight: 700 },
    { src: font("Tinos-Italic.ttf"), fontStyle: "italic" },
    { src: font("Tinos-BoldItalic.ttf"), fontWeight: 700, fontStyle: "italic" },
  ],
});
Font.registerHyphenationCallback((word) => [word]);

const INK = "#111111";
/** The badges: ink at 30%, as in cv-text.module.css. A plain grey, because printers handle it better than transparency. */
const STAMP = "#b8b8b8";

const stylesAt = (k: number) =>
  StyleSheet.create({
    page: {
      fontFamily: "Tinos",
      fontSize: 11 * k,
      lineHeight: 1.2,
      color: INK,
      paddingVertical: 34 * k,
      paddingHorizontal: 30,
    },
    name: { fontSize: 19 * k, fontWeight: 700, textAlign: "center", lineHeight: 1.2 },
    contact: { fontSize: 12.5 * k, textAlign: "center", marginTop: 3 * k },
    section: { borderTopWidth: 0.75, borderTopColor: INK, marginTop: 20 * k, paddingTop: 14 * k },
    label: { textTransform: "uppercase" },
    row: { flexDirection: "row" },
    left: { width: 108, paddingRight: 6 },
    right: { flex: 1 },
    head: { flexDirection: "row", justifyContent: "space-between", fontWeight: 700 },
    place: { paddingLeft: 12 },
    bullet: { flexDirection: "row", marginTop: 1 * k },
    link: { color: INK, textDecoration: "underline" },
    badges: { flexDirection: "row", gap: 6 * k, marginTop: 6 * k },
    badge: { width: 36 * k, height: 36 * k },
  });

type Styles = ReturnType<typeof stylesAt>;

function Spans({ spans, s }: { spans: Span[]; s: Styles }) {
  return spans.map((span, i) => {
    const style = {
      fontWeight: span.bold ? (700 as const) : (400 as const),
      fontStyle: span.italic ? ("italic" as const) : ("normal" as const),
    };
    return span.href ? (
      <Link key={i} src={span.href} style={[s.link, style]}>
        {span.text}
      </Link>
    ) : (
      <Text key={i} style={style}>
        {span.text}
      </Text>
    );
  });
}

function Line({ line, s, k }: { line: CvLine; s: Styles; k: number }) {
  if (line.kind === "bullet")
    return (
      <View style={[s.bullet, { paddingLeft: (10 + line.level * 14) * k }]} wrap={false}>
        <Text style={{ width: 11 * k }}>•</Text>
        <Text style={s.right}>
          <Spans spans={line.spans} s={s} />
        </Text>
      </View>
    );
  if (line.kind === "pair")
    return (
      <View style={s.row}>
        <Text style={{ width: 90 * k }}>
          <Spans spans={line.label} s={s} />
        </Text>
        <Text style={s.right}>
          <Spans spans={line.value} s={s} />
        </Text>
      </View>
    );
  return (
    <Text>
      <Spans spans={line.spans} s={s} />
    </Text>
  );
}

/** Redrawn as vectors, so they stay sharp at any zoom. */
function Badges({ badges, s }: { badges: Badge[]; s: Styles }) {
  return (
    <View style={s.badges}>
      {badges.map(({ file, href }) => {
        const svg = readFileSync(path.join(process.cwd(), "src/assets/badges", file), "utf8");
        return (
          <Link key={file} src={href} style={s.badge}>
            <Svg viewBox={svg.match(/viewBox="([^"]+)"/)![1]} style={s.badge}>
              {Array.from(svg.matchAll(/ d="([^"]+)"/g), ([, d], i) => (
                <Path key={i} d={d} fill={STAMP} />
              ))}
            </Svg>
          </Link>
        );
      })}
    </View>
  );
}

function CvDocument({ cv, k }: { cv: Cv; k: number }) {
  const s = stylesAt(k);
  const badges = validBadges();
  const current = currentRole(cv);
  return (
    <Document title={`${CV_NAME} – CV`} author={CV_NAME} language="en">
      <Page size="A4" style={s.page}>
        <Text style={s.name}>{CV_NAME}</Text>
        <Text style={s.contact}>
          {cv.contact.map((part, i) => (
            <Text key={i}>
              {i > 0 && " | "}
              {/* Contact details stay plain, as in the original; the email is still clickable. */}
              {part.map((span, j) =>
                span.href ? (
                  <Link key={j} src={span.href} style={{ color: INK, textDecoration: "none" }}>
                    {span.text}
                  </Link>
                ) : (
                  span.text
                ),
              )}
            </Text>
          ))}
        </Text>

        {cv.sections.map((section, i) => {
          const titled = section.entries.some((e) => e.title);
          return (
            <View key={i} style={s.section}>
              {titled && <Text style={s.label}>{section.title}</Text>}
              {section.entries.map((entry, j) => (
                <View key={j} style={[s.row, { marginTop: titled ? 13 * k : 0 }]}>
                  <View style={s.left}>
                    <Text style={titled ? {} : s.label}>{titled ? entry.date : j === 0 ? section.title : ""}</Text>
                    {entry === current && <Badges badges={badges} s={s} />}
                  </View>
                  <View style={s.right}>
                    {entry.title && (
                      <View style={[s.head, { marginBottom: 2 * k }]} minPresenceAhead={30}>
                        <Text style={s.right}>
                          <Spans spans={entry.title} s={s} />
                        </Text>
                        {entry.place && <Text style={s.place}>{entry.place}</Text>}
                      </View>
                    )}
                    {entry.lines.map((line, n) => (
                      <Line key={n} line={line} s={s} k={k} />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          );
        })}
      </Page>
    </Document>
  );
}

const pageCount = (pdf: Buffer) => pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length ?? 1;

/** Shrinks text up to 15% to stay on one page. Past that it runs to a second page, still readable. */
export async function renderCvPdf(cv: Cv): Promise<Buffer> {
  for (const k of [1, 0.97, 0.94, 0.91, 0.88, 0.85]) {
    const pdf = await renderToBuffer(<CvDocument cv={cv} k={k} />);
    if (pageCount(pdf) === 1) return pdf;
  }
  return renderToBuffer(<CvDocument cv={cv} k={1} />);
}
