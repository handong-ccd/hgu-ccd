import { DEFAULT_INTRO_EN, DEFAULT_INTRO_KO, DEFAULT_INTRO_TITLE } from "@/data/intro";
import { ADDRESS, SOCIAL_LINKS } from "@/data/site";
import type { SiteDto } from "@/types/api";
import { USE_MOCK, apiGet, buildOnce } from "./client";

export type SiteIntro = {
  /** 밑줄 친 제목 */
  heading: string;
  /** 제목 아래 문장 (줄 단위, 없으면 빈 배열) */
  subheading: string[];
  /** 영문·국문 문단 */
  en: string[];
  ko: string[];
};

/** GET /api/site — 소개글·주소 때문에 빌드가 깨지지 않도록 실패하면 null (기본값 사용) */
const getSite = buildOnce(async (): Promise<SiteDto | null> => {
  if (USE_MOCK) return null;
  try {
    return await apiGet<SiteDto>("/api/site");
  } catch (e) {
    console.warn("[site] 사이트 정보를 불러오지 못해 기본값을 사용합니다.", e);
    return null;
  }
});

const split = (text: string, separator: RegExp) =>
  text.split(separator).map((s) => s.trim()).filter(Boolean);

/** null·빈 문자열·공백뿐인 값이면 기본값 */
const orDefault = (value: string | null | undefined, fallback: string) => (value?.trim() ? value : fallback);

/** 학부 소개글 — 관리자에서 고친 값, 없으면 기본 문구 */
export async function getSiteIntro(): Promise<SiteIntro> {
  const site = await getSite();
  const [heading, ...subheading] = split(orDefault(site?.intro_title, DEFAULT_INTRO_TITLE), /\n/);
  return {
    heading,
    subheading,
    en: split(orDefault(site?.intro_en, DEFAULT_INTRO_EN), /\n\s*\n/),
    ko: split(orDefault(site?.intro_ko, DEFAULT_INTRO_KO), /\n\s*\n/),
  };
}

export type SiteInfo = {
  address: { en: string; ko: string };
  instagram: string;
  youtube: string;
  hgu: string;
};

/** 학부 주소·공식 채널 — 관리자에서 고친 값, 없으면 기본값 (data/site.ts) */
export async function getSiteInfo(): Promise<SiteInfo> {
  const site = await getSite();
  return {
    address: {
      en: orDefault(site?.address_en, ADDRESS.en),
      ko: orDefault(site?.address_ko, ADDRESS.ko),
    },
    instagram: orDefault(site?.instagram_url, SOCIAL_LINKS.instagram),
    youtube: orDefault(site?.youtube_url, SOCIAL_LINKS.youtube),
    hgu: orDefault(site?.hgu_url, SOCIAL_LINKS.hgu),
  };
}
