import { Fragment } from "react";
import { Container } from "@/components/ui/Container";
import { LineReveal } from "@/components/motion/LineReveal";
import { getSiteIntro } from "@/lib/api/site";

/** 배너 아래 학부 소개 — 제목 → 영문 → 국문 순으로 한 줄씩 등장. 문구는 관리자에서 수정 (GET /api/site) */
export async function Intro() {
  const { heading, subheading, en, ko } = await getSiteIntro();

  return (
    <section id="intro" aria-label="학부 소개" className="bg-black text-white 2xl:min-h-[960px]">
      <Container className="flex flex-col gap-[100px] pt-10 pb-[90px] md:flex-row md:justify-between md:gap-[60px] md:pt-[60px] md:pb-[100px]">
        <LineReveal
          as="h1"
          index={0}
          className="font-telegraf text-[36px] leading-[1.2] tracking-[-0.02em] md:min-w-0 md:flex-1 lg:text-[40px] 2xl:w-[716px] 2xl:flex-none 2xl:text-[64px]"
        >
          <span className="underline decoration-from-font underline-offset-auto">{heading}</span>
          {subheading.map((line, i) => (
            <Fragment key={i}>
              <br />
              {line}
            </Fragment>
          ))}
        </LineReveal>

        <div className="flex flex-col gap-6 md:w-[320px] md:shrink-0 lg:w-[371px] 2xl:w-[522px]">
          {en.map((text, i) => (
            <LineReveal
              key={i}
              index={1 + i}
              className="font-telegraf text-[16px] leading-[1.2] tracking-[-0.02em] 2xl:text-[24px]"
            >
              {text}
            </LineReveal>
          ))}
          {ko.map((text, i) => (
            <LineReveal
              key={i}
              index={1 + en.length + i}
              lang="ko"
              className="text-[13px] leading-[1.6] tracking-[-0.02em] lg:text-[12px] 2xl:text-[17px]"
            >
              {text}
            </LineReveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
