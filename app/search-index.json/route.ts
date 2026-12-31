import { buildSearchIndex } from "@/lib/search-index";

// ビルド時に一度だけ作り、静的ファイルとして配る
export const dynamic = "force-static";

export function GET() {
  return Response.json(buildSearchIndex());
}
