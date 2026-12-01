export type SectionId = "internos" | "externos";

export interface TopicRoute {
  slug: string;
  title: string;
  href: string;
  section: SectionId;
}

export interface TopicContent extends TopicRoute {
  /** Admite **negrita** y *itálica* (ver src/lib/rich-text.ts). Lo mismo influence y fact. */
  description: string;
  image: string;
  imageAlt: string;
}

export interface InternalPhaseContent extends TopicContent {
  displayTitle?: string;
  exploreImage: string;
  feelings: string[];
  influence: string;
  phrases: string[];
  fact: string;
}
