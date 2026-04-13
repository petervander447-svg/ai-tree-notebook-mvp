import { getLeafNode, getSortedBranches, getSummaryNode, searchNotes } from './mockData.js';

const app = document.querySelector('#app');
const treeViewportState = {
  x: 24,
  y: 24,
  scale: 1,
};

const LEVEL_STYLE = {
  branch: { color: '#1d4ed8', className: 'node-branch' },
  summary: { color: '#0369a1', className: 'node-summary' },
  leaf: { color: '#0f766e', className: 'node-leaf' },
};

function layout(content) {
  return `
    <header class="topbar">
      <h1>树状分类 AI 笔记本</h1>
      <a class="search-link" href="#/search">全局搜索</a>
    </header>
    <main class="content">${content}</main>
    <nav class="bottom-nav">
      <a href="#/">总览</a>
      <a href="#/canvas">说明</a>
      <a href="#/summary/frontend-arch">汇总页</a>
      <a href="#/leaf/react-state">正文页</a>
    </nav>
  `;
}

function homePage() {
  return `
    <section class="card free-canvas-card">
      <div class="card-header-row">
        <div>
          <h2>首页树状图总览</h2>
          <p class="meta">自由画布浏览（拖动画布 / 滚轮缩放 / 双击节点进入）</p>
        </div>
        <div class="zoom-controls">
          <button data-zoom="out" aria-label="缩小">-</button>
          <button data-zoom="in" aria-label="放大">+</button>
          <button data-zoom="reset" aria-label="重置">重置</button>
        </div>
      </div>
      <div id="tree-viewport" class="tree-viewport">
        <svg id="tree-links" class="tree-links"></svg>
        <div id="tree-layer" class="tree-layer"></div>
      </div>
    </section>
  `;
}

function canvasPage() {
  return `
    <section class="card">
      <h2>总览说明</h2>
      <p>首页已实现自动排版的树状总览：一级分支互相独立，按最近更新时间排序。</p>
      <ul>
        <li>点倒数第二层节点：进入汇总页</li>
        <li>点叶子节点：进入正文页</li>
      </ul>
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
      <p class="meta">所属一级分支：${node.branch.title}</p>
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
      <p class="meta">一级分支：${leaf.branch.title} / 汇总节点：${leaf.group.title}</p>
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

function formatDate(dateText) {
  return new Date(dateText).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function buildTreeLayout() {
  const branches = getSortedBranches();
  const nodes = [];
  const links = [];

  const levelX = {
    branch: 24,
    summary: 260,
    leaf: 480,
  };

  const branchGap = 44;
  const nodeHeight = {
    branch: 56,
    summary: 60,
    leaf: 56,
  };

  let cursorY = 24;

  branches.forEach((branch) => {
    const branchId = `branch:${branch.id}`;
    const summaryCount = branch.groups.length || 1;
    const leafCount = Math.max(branch.groups.reduce((acc, g) => acc + g.leaves.length, 0), 1);
    const stackHeight = Math.max(
      nodeHeight.branch,
      summaryCount * (nodeHeight.summary + 14) - 14,
      leafCount * (nodeHeight.leaf + 10) - 10
    );

    const branchY = cursorY + (stackHeight - nodeHeight.branch) / 2;
    nodes.push({
      id: branchId,
      level: 'branch',
      label: branch.title,
      sub: `更新 ${formatDate(branch.updatedAt)}`,
      x: levelX.branch,
      y: branchY,
      width: 190,
      height: nodeHeight.branch,
      route: null,
    });

    let summaryY = cursorY;
    branch.groups.forEach((group) => {
      const summaryId = `summary:${group.id}`;
      const groupLeafHeight = Math.max(group.leaves.length * (nodeHeight.leaf + 10) - 10, nodeHeight.summary);
      const summaryNodeY = summaryY + (groupLeafHeight - nodeHeight.summary) / 2;

      nodes.push({
        id: summaryId,
        level: 'summary',
        label: group.title,
        sub: group.summary,
        x: levelX.summary,
        y: summaryNodeY,
        width: 180,
        height: nodeHeight.summary,
        route: `#/summary/${group.id}`,
      });

      links.push({ from: branchId, to: summaryId });

      let leafY = summaryY;
      group.leaves.forEach((leaf) => {
        const leafId = `leaf:${leaf.id}`;
        nodes.push({
          id: leafId,
          level: 'leaf',
          label: leaf.title,
          sub: `更新 ${formatDate(leaf.updatedAt)}`,
          x: levelX.leaf,
          y: leafY,
          width: 180,
          height: nodeHeight.leaf,
          route: `#/leaf/${leaf.id}`,
        });
        links.push({ from: summaryId, to: leafId });
        leafY += nodeHeight.leaf + 10;
      });

      summaryY += groupLeafHeight + 14;
    });

    cursorY += stackHeight + branchGap;
  });

  return {
    nodes,
    links,
    width: 700,
    height: Math.max(cursorY + 24, 400),
  };
}

function renderTreeScene() {
  const viewport = document.querySelector('#tree-viewport');
  const treeLayer = document.querySelector('#tree-layer');
  const linkLayer = document.querySelector('#tree-links');

  if (!viewport || !treeLayer || !linkLayer) return;

  const scene = buildTreeLayout();

  treeLayer.innerHTML = scene.nodes
    .map((node) => {
      const style = LEVEL_STYLE[node.level];
      return `<button
          class="tree-node ${style.className}"
          style="left:${node.x}px;top:${node.y}px;width:${node.width}px;height:${node.height}px;"
          data-route="${node.route || ''}"
          data-level="${node.level}"
          ${node.route ? '' : 'disabled'}
        >
          <strong>${node.label}</strong>
          <span>${node.sub}</span>
        </button>`;
    })
    .join('');

  treeLayer.style.width = `${scene.width}px`;
  treeLayer.style.height = `${scene.height}px`;

  const nodeMap = Object.fromEntries(scene.nodes.map((node) => [node.id, node]));
  linkLayer.setAttribute('viewBox', `0 0 ${scene.width} ${scene.height}`);
  linkLayer.innerHTML = scene.links
    .map((link) => {
      const from = nodeMap[link.from];
      const to = nodeMap[link.to];
      const x1 = from.x + from.width;
      const y1 = from.y + from.height / 2;
      const x2 = to.x;
      const y2 = to.y + to.height / 2;
      const cp = (x2 - x1) * 0.45;
      return `<path d="M ${x1} ${y1} C ${x1 + cp} ${y1}, ${x2 - cp} ${y2}, ${x2} ${y2}" />`;
    })
    .join('');

  linkLayer.style.width = `${scene.width}px`;
  linkLayer.style.height = `${scene.height}px`;

  applyViewportTransform();
  bindTreeInteractions(viewport);

  treeLayer.querySelectorAll('.tree-node').forEach((nodeEl) => {
    nodeEl.addEventListener('click', () => {
      const route = nodeEl.dataset.route;
      if (route) window.location.hash = route;
    });
  });
}

function applyViewportTransform() {
  const treeLayer = document.querySelector('#tree-layer');
  const linkLayer = document.querySelector('#tree-links');
  if (!treeLayer || !linkLayer) return;

  const transform = `translate(${treeViewportState.x}px, ${treeViewportState.y}px) scale(${treeViewportState.scale})`;
  treeLayer.style.transform = transform;
  linkLayer.style.transform = transform;
}

function bindTreeInteractions(viewport) {
  const inBtn = document.querySelector('[data-zoom="in"]');
  const outBtn = document.querySelector('[data-zoom="out"]');
  const resetBtn = document.querySelector('[data-zoom="reset"]');

  inBtn?.addEventListener('click', () => zoomAt(1.15));
  outBtn?.addEventListener('click', () => zoomAt(0.85));
  resetBtn?.addEventListener('click', () => {
    treeViewportState.x = 24;
    treeViewportState.y = 24;
    treeViewportState.scale = 1;
    applyViewportTransform();
  });

  let isDragging = false;
  let startX = 0;
  let startY = 0;

  viewport.onpointerdown = (event) => {
    isDragging = true;
    viewport.setPointerCapture(event.pointerId);
    startX = event.clientX - treeViewportState.x;
    startY = event.clientY - treeViewportState.y;
  };

  viewport.onpointermove = (event) => {
    if (!isDragging) return;
    treeViewportState.x = event.clientX - startX;
    treeViewportState.y = event.clientY - startY;
    applyViewportTransform();
  };

  viewport.onpointerup = () => {
    isDragging = false;
  };

  viewport.onwheel = (event) => {
    event.preventDefault();
    const factor = event.deltaY < 0 ? 1.08 : 0.92;
    zoomAt(factor, event.offsetX, event.offsetY);
  };
}

function zoomAt(factor, originX = 160, originY = 160) {
  const prev = treeViewportState.scale;
  const next = Math.min(1.8, Math.max(0.65, prev * factor));
  if (next === prev) return;

  treeViewportState.x = originX - ((originX - treeViewportState.x) / prev) * next;
  treeViewportState.y = originY - ((originY - treeViewportState.y) / prev) * next;
  treeViewportState.scale = next;
  applyViewportTransform();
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

  if (!route) renderTreeScene();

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
        .map((item) => {
          const routeTo = item.type === 'leaf' ? `#/leaf/${item.id}` : item.type === 'summary' ? `#/summary/${item.id}` : '#/';
          return `<li>
            <a href="${routeTo}">${item.title}</a>
            <p>${item.excerpt}</p>
          </li>`;
        })
        .join('');
    });
  }
}

window.addEventListener('hashchange', render);
render();
