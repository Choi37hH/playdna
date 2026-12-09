import { handle } from "@/lib/http";
import { TAG_CATEGORIES } from "@/modules/catalog/tags";

export async function GET() {
  return handle(async () => ({ categories: TAG_CATEGORIES }));
}
