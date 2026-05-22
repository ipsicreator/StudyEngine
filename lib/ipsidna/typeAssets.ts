import type { EngineType } from "./questions";

export const ENGINE_ASSET: Record<EngineType, { label: string; svgSrc: string; alt: string }> = {
  SEDAN: { label: "세단형", svgSrc: "/study-engine/types/sedan.svg", alt: "세단형 아이캐처" },
  SUV: { label: "SUV형", svgSrc: "/study-engine/types/suv.svg", alt: "SUV형 아이캐처" },
  SPORTS: { label: "스포츠카형", svgSrc: "/study-engine/types/sports.svg", alt: "스포츠카형 아이캐처" },
  OFFROAD: { label: "오프로드형", svgSrc: "/study-engine/types/offroad.svg", alt: "오프로드형 아이캐처" },
};

