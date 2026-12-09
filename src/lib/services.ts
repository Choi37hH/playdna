/** API 계층이 서비스 계층을 얻는 단일 진입점 */
import { getDb } from "./db";
import { MemberService } from "@/modules/member/service";
import { CatalogService } from "@/modules/catalog/service";
import { TasteService } from "@/modules/taste/service";
import { CommunityService } from "@/modules/community/service";
import { ShowcaseService } from "@/modules/showcase/service";
import { ReferenceService } from "@/modules/reference/service";

export async function services() {
  const db = await getDb();
  return {
    member: new MemberService(db),
    catalog: new CatalogService(db),
    taste: new TasteService(db),
    community: new CommunityService(db),
    showcase: new ShowcaseService(db),
    reference: new ReferenceService(db),
  };
}
