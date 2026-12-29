import { ImageResponse } from "next/og";
import { getBranding } from "@/shell/branding/server";

// The app icon on the home screen, as a picture a phone accepts: the logo on a dark tile, or the first letter until there is a logo.
// "m=1" leaves wide empty edges, so a phone that crops the icon into a circle still shows all of it.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const size = Math.min(512, Math.max(48, Number(q.get("s")) || 192));
  const safe = q.get("m") === "1" ? 0.62 : 0.78;
  const { name, logoUrl } = await getBranding();
  const letter = (Array.from(name.trim())[0] ?? "?").toUpperCase();
  const box = Math.round(size * safe);
  return new ImageResponse(
    (
      <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: "#0f1419", color: "#ffffff" }}>
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- drawn into a picture on the server, not shown on a page
          <img src={logoUrl} alt="" width={box} height={box} style={{ objectFit: "contain" }} />
        ) : (
          <div style={{ fontSize: Math.round(size * 0.55), fontWeight: 700, lineHeight: 1 }}>{letter}</div>
        )}
      </div>
    ),
    { width: size, height: size, headers: { "Cache-Control": "no-cache" } },
  );
}
