import { EMBLEM_SHIELD_PATH, EMBLEM_STROKE_WIDTH, EMBLEM_VIEWBOX } from "@bam/ui";
import { color } from "@bam/ui/tokens";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iOS: the emblem on the dark background. Logo is a replaceable draft (Q08). */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: color.dark.bg,
        position: "relative",
      }}
    >
      <svg viewBox={EMBLEM_VIEWBOX} width={120} height={135}>
        <path
          d={EMBLEM_SHIELD_PATH}
          fill="none"
          stroke={color.dark.accent}
          strokeWidth={EMBLEM_STROKE_WIDTH}
          strokeLinejoin="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          display: "flex",
          color: color.dark.text,
          fontSize: 40,
          fontWeight: 700,
          letterSpacing: 1,
        }}
      >
        BAM
      </div>
    </div>,
    size,
  );
}
