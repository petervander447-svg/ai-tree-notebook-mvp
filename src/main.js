import { getLeafNode, getSummaryNode, searchNotes, treeData } from './mockData.js';

const app = document.querySelector('#app');

function layout(content) {
  return `
    <header class="topbar">
      <h1>树状分类 AI 笔记本</h1>
      <a class="search-link" href="#/search">全局搜索</a>
    </header>
    <main class="content">${content}</main>
    <nav class="bottom-nav">
      <a href="#/">首页</a>
      <a href="#/canvas">树状图</a>
      <a href="#/summary/frontend">汇总页</a>
      <a href="#/leaf/react-state">正文页</a>
    </nav>
  `;
}

function homePage() {
  return `
    <section class="card">
      <h2>首页占位</h2>
      <p>这是手机优先 MVP 的首页，后续可放最近编辑、快捷创建和 AI 推荐入口。</p>
      <h3>Mock 树结构</h3>
      <ul>
        ${treeData.children
          .map(
            (group) => `<li>${group.title}（${group.leaves.length} 篇笔记）</li>`
          )
          .join('')}
      </ul>
    </section>
  `;
}

function canvasPage() {
  return `
    <section class="card">
      <h2>树状图画布区域占位</h2>
      <p>后续可替换为可拖拽/缩放的树状图组件。</p>
      <div class="canvas-placeholder">
        ${treeData.children
          .map(
            (group) => `<div class="node">
                <strong>${group.title}</strong>
                <span>${group.leaves.map((leaf) => leaf.title).join(' / ')}</span>
              </div>`
          )
          .join('')}
      </div>
    </section>
  `;
}

function summaryPage(summaryId) {
  const node = getSummaryNode(summaryId);
  if (!node) return notFoundPage();

  return `
    <section class="card">
      <h2>倒数第二层汇总页占位</h2>
      <h3>${node.title}</h3>
      <p>${node.summary}</p>
      <ul>
        ${node.leaves
          .map((leaf) => `<li><a href="#/leaf/${leaf.id}">${leaf.title}</a></li>`)
          .join('')}
      </ul>
    </section>
  `;
}

function leafPage(leafId) {
  const leaf = getLeafNode(leafId);
  if (!leaf) return notFoundPage();

  return `
    <section class="card">
      <h2>叶子节点正文页占位</h2>
      <h3>${leaf.title}</h3>
      <p class="meta">分类：${leaf.parent.title}</p>
      <article class="article">${leaf.content}</article>
    </section>
  `;
}

function searchPage() {
  return `
    <section class="card">
      <h2>全局搜索入口占位</h2>
      <input id="search-input" type="search" placeholder="输入关键词搜索笔记" />
      <ul id="search-results" class="search-results"></ul>
    </section>
  `;
}

function notFoundPage() {
  return `
    <section class="card">
      <h2>页面不存在</h2>
      <p>请从底部导航返回可访问页面。</p>
    </section>
  `;
}

function render() {
  const hash = window.location.hash || '#/';
  const [, route, param] = hash.match(/^#\/([^/]*)(?:\/(.+))?$/) || [];

  let content = '';
  if (!route) content = homePage();
  else if (route === 'canvas') content = canvasPage();
  else if (route === 'summary') content = summaryPage(param);
  else if (route === 'leaf') content = leafPage(param);
  else if (route === 'search') content = searchPage();
  else content = notFoundPage();

  app.innerHTML = layout(content);

  if (route === 'search') {
    const input = document.querySelector('#search-input');
    const results = document.querySelector('#search-results');

    input?.addEventListener('input', (event) => {
      const matches = searchNotes(event.target.value);
      if (!matches.length) {
        results.innerHTML = '<li class="muted">暂无匹配结果</li>';
        return;
      }

      results.innerHTML = matches
        .map(
          (item) => `<li>
            <a href="#/${item.type === 'summary' ? 'summary' : 'leaf'}/${item.id}">${item.title}</a>
            <p>${item.excerpt}</p>
          </li>`
        )
        .join('');
    });
  }
}

window.addEventListener('hashchange', render);
render();
