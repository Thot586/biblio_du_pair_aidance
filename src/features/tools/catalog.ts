import { TOOL_ROUTES } from '@/content/addresses';
import { editorial } from '@/content/editorial';
import type { ToolId } from '@/content/types';

export interface ToolEntry {
  id: ToolId;
  slug: string;
  title: string;
  summary: string;
  /** Les autres noms qu'on donne à l'outil ailleurs : la recherche du site les connaît. */
  aliases?: readonly string[];
}

export const TOOLS: readonly ToolEntry[] = (Object.keys(TOOL_ROUTES) as ToolId[]).map((id) => ({
  id,
  slug: TOOL_ROUTES[id],
  ...editorial.tools[id],
}));

export function findTool(id: ToolId): ToolEntry {
  const tool = TOOLS.find((entry) => entry.id === id);
  if (!tool) throw new Error(`Outil inconnu : ${id}`);
  return tool;
}

export interface ToolGroup {
  title: string;
  tools: readonly ToolEntry[];
}

/** Les outils, rangés selon ce que la personne veut faire. */
export const TOOL_GROUPS: readonly ToolGroup[] = editorial.toolGroups.map(({ title, tools }) => ({
  title,
  tools: tools.map(findTool),
}));
