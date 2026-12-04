import type { APIRoute, GetStaticPaths } from 'astro';
import { absolute, toMarkdown } from '../../markdown';
import { getLab, labSections } from '../../site';

export const getStaticPaths = (() => labSections.map((s) => ({ params: { section: s.id }, props: { section: s } }))) satisfies GetStaticPaths;

// заголовки документа на уровень ниже, код не трогаем
const demote = (md: string) =>
  md
    .split(/(^```[\s\S]*?^```)/m)
    .map((part, i) => (i % 2 ? part : part.replace(/^(#{1,5}) /gm, '#$1 ')))
    .join('');

// подраздел одним файлом: как пользоваться, оглавление, полный текст — одна ссылка для Claude
export const GET: APIRoute = async ({ props }) => {
  const { section } = props as { section: (typeof labSections)[number] };
  const entries = await getLab(section.id);
  const parts = [
    `# Экспериментально: ${section.title.toLowerCase()}`,
    [
      'Как пользоваться:',
      '',
      '- Тексты без версий и меняются свободно: для проекта сохрани копию нужных документов.',
      '- В каждом документе: правила (обязательное, без привязки к стеку), «Проверка» — по чему проверить соответствие, «Образец» — один из вариантов реализации на указанном стеке.',
      '- Совпадает стек — бери образец почти целиком; другой стек — следуй правилам, образец — для ориентира.',
      '- Если в документе есть выбор (режим, вариант), спроси человека, какой нужен, прежде чем делать.',
    ].join('\n'),
    [
      '## Документы',
      '',
      ...entries.map((e) => `- [${e.data.title}](${absolute(`lab/${e.id}.md`)}): ${e.data.description}`),
    ].join('\n'),
    ...entries.map((e) => demote(toMarkdown(e.data, e.body ?? '')).trim()),
  ];
  return new Response(parts.join('\n\n') + '\n', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
