import { editorial } from '@/content/editorial';
import type { ReferenceEntry, SourceType } from './types';

export type TextFieldKey =
  | 'title'
  | 'container'
  | 'volume'
  | 'issue'
  | 'pages'
  | 'edition'
  | 'publisher'
  | 'degree'
  | 'university'
  | 'archive'
  | 'mediaLabel'
  | 'place'
  | 'consulted'
  | 'doi'
  | 'url'
  | 'originalYear';

export interface FieldSpec {
  key: TextFieldKey;
  label: string;
  hint?: string;
  placeholder?: string;
  required?: boolean;
}

export interface SourceTypeDefinition {
  id: SourceType;
  label: string;
  /** Comment reconnaître ce type de document. */
  clue: string;
  frequent: boolean;
  creatorsLabel: string;
  /** Une loi n'a pas d'auteur. */
  hasCreators: boolean;
  /** Pages web, vidéos, émissions et colloques : date complète si on la connaît. */
  fullDate: boolean;
  /** Chapitre : on saisit aussi les personnes qui dirigent le livre. */
  hasEditors: boolean;
  /** Livre : la personne indiquée dirige l'ouvrage. */
  canBeEdited: boolean;
  fields: readonly FieldSpec[];
}

/** Les champs et leurs contraintes suivent le moteur APA. Aude choisit leurs textes. */
const FORMATS = [
  {
    id: 'article',
    hasCreators: true,
    frequent: true,
    fullDate: false,
    hasEditors: false,
    canBeEdited: false,
    fields: [
      {
        key: 'title',
        required: true,
      },
      {
        key: 'container',
        required: true,
      },
      {
        key: 'volume',
      },
      {
        key: 'issue',
      },
      {
        key: 'pages',
      },
      {
        key: 'doi',
      },
      {
        key: 'url',
      },
    ],
  },
  {
    id: 'book',
    hasCreators: true,
    frequent: true,
    fullDate: false,
    hasEditors: false,
    canBeEdited: true,
    fields: [
      {
        key: 'title',
        required: true,
      },
      {
        key: 'edition',
      },
      {
        key: 'publisher',
        required: true,
      },
      {
        key: 'originalYear',
      },
      {
        key: 'doi',
      },
      {
        key: 'url',
      },
    ],
  },
  {
    id: 'chapter',
    hasCreators: true,
    frequent: true,
    fullDate: false,
    hasEditors: true,
    canBeEdited: false,
    fields: [
      {
        key: 'title',
        required: true,
      },
      {
        key: 'container',
        required: true,
      },
      {
        key: 'pages',
        required: true,
      },
      {
        key: 'publisher',
        required: true,
      },
      {
        key: 'doi',
      },
    ],
  },
  {
    id: 'thesis',
    hasCreators: true,
    frequent: true,
    fullDate: false,
    hasEditors: false,
    canBeEdited: false,
    fields: [
      {
        key: 'title',
        required: true,
      },
      {
        key: 'degree',
        required: true,
      },
      {
        key: 'university',
        required: true,
      },
      {
        key: 'archive',
      },
      {
        key: 'url',
      },
    ],
  },
  {
    id: 'report',
    hasCreators: true,
    frequent: true,
    fullDate: false,
    hasEditors: false,
    canBeEdited: false,
    fields: [
      {
        key: 'title',
        required: true,
      },
      {
        key: 'url',
      },
    ],
  },
  {
    id: 'webpage',
    hasCreators: true,
    frequent: true,
    fullDate: true,
    hasEditors: false,
    canBeEdited: false,
    fields: [
      {
        key: 'title',
        required: true,
      },
      {
        key: 'container',
      },
      {
        key: 'url',
        required: true,
      },
      {
        key: 'consulted',
      },
    ],
  },
  {
    id: 'legal',
    hasCreators: false,
    frequent: false,
    fullDate: false,
    hasEditors: false,
    canBeEdited: false,
    fields: [
      {
        key: 'title',
        required: true,
      },
      {
        key: 'url',
      },
    ],
  },
  {
    id: 'video',
    hasCreators: true,
    frequent: false,
    fullDate: true,
    hasEditors: false,
    canBeEdited: false,
    fields: [
      {
        key: 'title',
        required: true,
      },
      {
        key: 'mediaLabel',
        required: true,
      },
      {
        key: 'container',
      },
      {
        key: 'url',
        required: true,
      },
    ],
  },
  {
    id: 'broadcast',
    hasCreators: true,
    frequent: false,
    fullDate: true,
    hasEditors: false,
    canBeEdited: false,
    fields: [
      {
        key: 'title',
        required: true,
      },
      {
        key: 'mediaLabel',
        required: true,
      },
      {
        key: 'container',
      },
      {
        key: 'publisher',
      },
      {
        key: 'url',
      },
    ],
  },
  {
    id: 'conference',
    hasCreators: true,
    frequent: false,
    fullDate: true,
    hasEditors: false,
    canBeEdited: false,
    fields: [
      {
        key: 'title',
        required: true,
      },
      {
        key: 'container',
        required: true,
      },
      {
        key: 'place',
      },
      {
        key: 'doi',
      },
      {
        key: 'url',
      },
    ],
  },
  {
    id: 'dictionary',
    hasCreators: true,
    frequent: false,
    fullDate: false,
    hasEditors: false,
    canBeEdited: false,
    fields: [
      {
        key: 'title',
        required: true,
      },
      {
        key: 'container',
        required: true,
      },
      {
        key: 'url',
        required: true,
      },
      {
        key: 'consulted',
      },
    ],
  },
  {
    id: 'other',
    hasCreators: true,
    frequent: false,
    fullDate: false,
    hasEditors: false,
    canBeEdited: false,
    fields: [
      {
        key: 'title',
        required: true,
      },
      {
        key: 'mediaLabel',
        required: true,
      },
      {
        key: 'container',
      },
      {
        key: 'url',
      },
    ],
  },
] as const;

export const SOURCE_TYPES: readonly SourceTypeDefinition[] = FORMATS.map(
  ({ id, fields, ...format }) => {
    const { fields: textes, ...presentation } =
      editorial.toolContent['mise-en-forme-apa'].documentTypes[id];
    return {
      id,
      ...format,
      ...presentation,
      creatorsLabel: 'creatorsLabel' in presentation ? presentation.creatorsLabel : '',
      fields: fields.map(({ key, ...specification }) => ({
        key,
        ...specification,
        ...textes[key as keyof typeof textes],
      })),
    };
  },
);

export function sourceTypeDefinition(type: SourceType): SourceTypeDefinition {
  const definition = SOURCE_TYPES.find((candidate) => candidate.id === type);
  if (!definition) throw new Error(`Type inconnu : ${type}`);
  return definition;
}

/** Les informations indispensables encore absentes, à signaler sans bloquer. */
export function missingInformation(entry: ReferenceEntry): string[] {
  const definition = sourceTypeDefinition(entry.type);
  const missing: string[] = [];

  const hasCreator = entry.creators.some((creator) =>
    creator.kind === 'person' ? creator.family.trim() : creator.name.trim(),
  );
  if (definition.hasCreators && !hasCreator) missing.push(definition.creatorsLabel);
  if (!entry.date?.year.trim() && definition.hasCreators && !definition.fullDate) {
    missing.push('Année');
  }
  for (const field of definition.fields) {
    if (field.required && !entry[field.key]?.toString().trim()) missing.push(field.label);
  }
  return missing;
}
