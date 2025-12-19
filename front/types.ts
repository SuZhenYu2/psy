
export enum ScaleStyle {
  Professional = 'professional',
  Colloquial = 'colloquial',
  Humorous = 'humorous'
}

export type ItemType = 'likert' | 'text' | 'rating';

export interface PsychometricItem {
  id: string;
  text: string;
  type: ItemType;
  isReversed: boolean;
  dimension: string;
  metadata: {
    difficulty: number;
    keywords: string[];
    validityExplanation: string;
  };
}

export interface ScaleDimension {
  name: string;
  description: string;
}

export interface PsychometricScale {
  id: string;
  version: string;
  name: string;
  targetConstruct: string;
  instructions: string;
  dimensions: ScaleDimension[];
  items: PsychometricItem[];
  options: string[];
  metadata: {
    recommendedSampleSize: number;
    expectedAlpha: number;
    completionTimeMin: number;
  };
  status: 'draft' | 'review' | 'published';
  createdAt: string;
}

export interface ResponseMetadata {
  timeSpentMs: number;
  blurCount: number;
  isSuspiciouslyFast: boolean;
}

export interface ScaleResponse {
  itemId: string;
  score?: number;
  textResponse?: string;
  metadata: ResponseMetadata;
}

export interface AssessmentSession {
  scaleId: string;
  responses: ScaleResponse[];
  totalBlurCount: number;
  totalTimeMs: number;
  isFlagged: boolean;
}
