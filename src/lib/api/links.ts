import { NETWORK_GROUPS, RELATED_LINKS } from "@/data/site";
import type { LinkGroupDto } from "@/types/api";
import { USE_MOCK, apiGet, buildOnce } from "./client";

export type SiteLink = { label: string; href: string };
export type SiteLinkGroup = { title: string; links: SiteLink[] };

/** GET /api/links?location=FOOTER — 푸터 Related Links (주소가 없는 항목은 숨김) */
export const getRelatedLinks = buildOnce(async (): Promise<readonly SiteLink[]> => {
  if (USE_MOCK) return RELATED_LINKS;
  const groups = await apiGet<LinkGroupDto[]>("/api/links?location=FOOTER");
  return groups.flatMap((g) => g.links.flatMap(({ label, url }) => (url ? [{ label, href: url }] : [])));
});

/** GET /api/links?location=NETWORK — 네트웍스 페이지 (주소가 없는 항목은 "#" 으로 이름만 표시) */
export const getNetworkGroups = buildOnce(async (): Promise<readonly SiteLinkGroup[]> => {
  if (USE_MOCK) return NETWORK_GROUPS;
  const groups = await apiGet<LinkGroupDto[]>("/api/links?location=NETWORK");
  return groups.map((g) => ({
    title: g.category ?? "",
    links: g.links.map(({ label, url }) => ({ label, href: url || "#" })),
  }));
});
