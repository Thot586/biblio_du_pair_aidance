import { editorial } from '@/content/editorial';

export interface ToolAdvice {
  name: string;
  url: string;
  why: string;
}

export interface Need {
  id: string;
  label: string;
  /** Le conseil général, comme le dirait une documentaliste. */
  advice: string;
  tools: readonly ToolAdvice[];
  lesson: { label: string; to: string };
}

export const NEEDS: readonly Need[] = editorial.toolContent['choisir-outil'].needs;
