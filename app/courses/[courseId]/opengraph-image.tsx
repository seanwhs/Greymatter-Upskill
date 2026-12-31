import { ImageResponse } from "next/og";

import { courseById } from "@/lib/content/schema";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Greymatter Upskill course";

/** Per-course OG card — built-in next/og, zero extra dependencies (v1.1 candidate shipped early). */
export default async function OgImage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const course = courseById(courseId);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #0e1117 0%, #161b26 60%, #1d1836 100%)",
          color: "#e6e9f0",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#2dd4bf", letterSpacing: 4 }}>
          GREYMATTER UPSKILL
        </div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 800, marginTop: 24 }}>
          {course ? `${course.icon} ${course.title}` : "🧠 Greymatter Upskill"}
        </div>
        <div style={{ display: "flex", fontSize: 34, color: "#9aa3bd", marginTop: 24, maxWidth: 980 }}>
          {course?.tagline ?? "Learn. Build. Repeat."}
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#8b7cf6", marginTop: 40 }}>
          {course ? `${course.difficulty} · ${course.duration}` : "Learn. Build. Repeat."}
        </div>
      </div>
    ),
    size,
  );
}
