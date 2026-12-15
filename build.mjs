import { access, cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const assets = new URL('./assets/', import.meta.url);
const output = new URL('./dist/', import.meta.url);
const photos = JSON.parse(await readFile(new URL('./photos.json', import.meta.url), 'utf8'));
const sections = [
  { id: 'about', label: '个人介绍', domain: 'fan-wang.top' },
  { id: 'work', label: '课程作业', domain: 'work.fan-wang.top' },
  { id: 'photos', label: '摄影作品', domain: 'photos.fan-wang.top' },
];
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const sectionLink = (id, label, className) => {
  const section = sections.find(item => item.id === id);
  return `<a href="/${id}.html" data-domain="${section.domain}" class="${className}">${label}</a>`;
};
const github = 'https://github.com/wangfan060312-cloud';

function layout(page, body) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(page.description)}">
  <meta name="theme-color" content="#f5f3eb">
  <title>${escape(page.title)}</title>
  <link rel="canonical" href="https://${sections.find(item => item.id === page.id).domain}/">
  <link rel="icon" href="/assets/icon.png">
  <link rel="stylesheet" href="/assets/site.css">
  <script defer src="/assets/site.js"></script>
</head>
<body class="${page.id}">
  <a href="#content" class="skip">跳至内容</a>
  <header class="masthead">
    <div class="wrap masthead-inner">
      ${sectionLink('about', '<span class="mark" aria-hidden="true">W.</span><span>王帆 <span class="brand-en">FAN WANG</span></span>', 'brand')}
      <nav aria-label="网站导航">
        ${sections.map(section => `<a href="/${section.id}.html" data-domain="${section.domain}"${section.id === page.id ? ' aria-current="page"' : ''}>${section.label}</a>`).join('')}
      </nav>
    </div>
  </header>
  <main id="content" class="wrap">
    ${body}
  </main>
  <footer class="wrap footer"><span>王帆 · Fan Wang</span><a href="${github}">GitHub <span aria-hidden="true">↗</span></a></footer>
</body>
</html>
`;
}

const about = `
<section class="home-hero">
  <div class="home-copy">
    <p class="overline">FAN WANG</p>
    <h1>你好，<br>我是王帆<span>。</span></h1>
    <p class="lead">我在江苏海洋大学学习，做过 WebGIS 和空间数据相关的课程项目，也用摄影记录生活。</p>
    <div class="actions">
      ${sectionLink('work', '查看课程作业 <span aria-hidden="true">↗</span>', 'button')}
      ${sectionLink('photos', '浏览摄影作品 <span aria-hidden="true">↗</span>', 'text-link')}
    </div>
  </div>
  <figure class="atlas">
    <img src="/assets/commute-map.webp" width="1080" height="810" alt="苍梧与通灌校区之间的通勤线路示意">
    <figcaption><span>连云港 · 校区通勤线路</span><span>34.60° N / 119.19° E</span></figcaption>
  </figure>
</section>
<section class="directories" aria-label="作品入口">
  ${sectionLink('work', '<span><strong>课程作业</strong><small>WebGIS、地图与空间分析</small></span><span class="arrow" aria-hidden="true">↗</span>', 'directory')}
  ${sectionLink('photos', '<span><strong>摄影作品</strong><small>个人照片与影像系列</small></span><span class="arrow" aria-hidden="true">↗</span>', 'directory')}
</section>`;

const work = `
<section class="page-heading"><p class="overline">COURSEWORK</p><h1>课程作业<span>。</span></h1><p class="lead">地图服务与空间数据的课程实践。</p></section>
<article class="project">
  <div class="project-visual"><img src="/assets/commute-map.webp" width="1080" height="810" alt="从苍梧校区到通灌校区的通勤线路示意"></div>
  <div class="project-copy">
    <p class="overline">地理信息系统服务 · 期末大作业</p>
    <h2>海大赶课</h2>
    <p>江苏海洋大学跨校区通勤 WebGIS。可以按校门、时间查找班次和车牌，也可以直接提问，查看预计到达时间与步行接驳路线。</p>
    <div class="actions">
      <a class="button" href="https://commute.fan-wang.top/">打开在线演示 <span aria-hidden="true">↗</span></a>
      <a class="text-link" href="${github}/haida-commute">查看项目代码 <span aria-hidden="true">↗</span></a>
    </div>
    <p class="attribution">线路示意数据 © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap 贡献者</a></p>
  </div>
</article>`;

const photoCards = [];
for (const photo of photos) {
  if (!/^[\w.-]+\.(avif|webp|jpe?g|png)$/i.test(photo.file) || !photo.title || !photo.alt) {
    throw new Error('每张照片须填写有效的 file、title 和 alt。');
  }
  await access(new URL(`photos/${photo.file}`, assets));
  const src = `/assets/photos/${encodeURIComponent(photo.file)}`;
  photoCards.push(`<figure class="photo"><a href="${src}"><img src="${src}" alt="${escape(photo.alt)}" loading="lazy" decoding="async"></a><figcaption><strong>${escape(photo.title)}</strong>${photo.caption ? `<span>${escape(photo.caption)}</span>` : ''}</figcaption></figure>`);
}
const gallery = `
<section class="page-heading"><p class="overline">PHOTOGRAPHY</p><h1>摄影作品<span>。</span></h1></section>
${photoCards.length ? `<div class="photo-grid">${photoCards.join('')}</div>` : '<div class="gallery-empty"><div class="viewfinder" aria-hidden="true"></div><p>照片整理中</p></div>'}`;

await mkdir(output, { recursive: true });
await cp(assets, new URL('assets/', output), { recursive: true });
const pages = [
  { id: 'about', title: '王帆 · 个人主页', description: '王帆的个人介绍、课程作业和摄影作品。', body: about },
  { id: 'work', title: '课程作业 · 王帆', description: '王帆的地图服务与空间数据课程项目。', body: work },
  { id: 'photos', title: '摄影作品 · 王帆', description: '王帆的个人摄影作品。', body: gallery },
];
await Promise.all(pages.map(page => writeFile(new URL(`${page.id}.html`, output), layout(page, page.body))));
