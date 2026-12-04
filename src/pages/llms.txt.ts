import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { absolute } from '../markdown';
import { getLab, getPosts, labSections, SITE_TITLE } from '../site';

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const pages = await getCollection('pages');
  const lab = await Promise.all(
    labSections.map(async (s) =>
      [
        `## Экспериментально: ${s.title.toLowerCase()}`,
        '',
        `Без версий, текст меняется свободно. Всё одним файлом: ${absolute(`lab/${s.id}.md`)}`,
        '',
        ...(await getLab(s.id)).map((e) => `- [${e.data.title}](${absolute(`lab/${e.id}.md`)}): ${e.data.description}`),
      ].join('\n'),
    ),
  );
  const parts = [
    `# ${SITE_TITLE}`,
    '> Личный блог о разном, гайды и практики jcb-* — правила для проектов, на которые можно сослаться с версией.',
    `Практики: ${absolute('practices/llms.txt')} — оглавление, как пользоваться, ссылки на .md каждой практики.`,
    [
      '## Блог',
      '',
      ...posts.map((post) => `- [${post.data.title}](${absolute(`blog/${post.id}.md`)}): ${post.data.description}`),
    ].join('\n'),
    ...lab,
    ['## Страницы', '', ...pages.map((page) => `- [${page.data.title}](${absolute(`${page.id}.md`)})`)].join('\n'),
  ];
  return new Response(parts.join('\n\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
