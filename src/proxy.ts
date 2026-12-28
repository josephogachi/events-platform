import { NextRequest, NextResponse } from "next/server";

const ROOT = process.env.ROOT_DOMAIN ?? "localhost:3000";

// amina.yourdomain.com is served by /s/amina
export function proxy(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  if (!host.endsWith(`.${ROOT}`)) return NextResponse.next();
  const sub = host.slice(0, -(ROOT.length + 1));
  if (sub === "www") return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/s/${sub}${url.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = { matcher: ["/((?!api|_next|.*\\..*).*)"] };
