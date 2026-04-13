export const branchForest = [
  {
    id: 'product',
    title: '产品策略',
    updatedAt: '2026-04-12T18:30:00Z',
    groups: [
      {
        id: 'roadmap',
        title: '路线图汇总',
        summary: '倒数第二层：聚焦季度目标、里程碑与风险。',
        leaves: [
          {
            id: 'q2-plan',
            title: 'Q2 规划草案',
            updatedAt: '2026-04-11T09:00:00Z',
            content: '叶子正文：本季度优先完成树状图交互、搜索可用性与协作评论。',
          },
          {
            id: 'risk-log',
            title: '风险台账',
            updatedAt: '2026-04-10T02:00:00Z',
            content: '叶子正文：记录性能、数据一致性与权限边界风险，以及缓解方案。',
          },
        ],
      },
    ],
  },
  {
    id: 'engineering',
    title: '工程实践',
    updatedAt: '2026-04-13T02:10:00Z',
    groups: [
      {
        id: 'frontend-arch',
        title: '前端架构汇总',
        summary: '倒数第二层：组件规范、状态管理与发布流程。',
        leaves: [
          {
            id: 'react-state',
            title: 'React 状态管理对比',
            updatedAt: '2026-04-12T21:00:00Z',
            content: '叶子正文：比较 useState / Zustand / Redux 的复杂度与性能边界。',
          },
          {
            id: 'mobile-layout',
            title: '移动端布局清单',
            updatedAt: '2026-04-12T12:00:00Z',
            content: '叶子正文：包含点击热区、安全区、字号梯度和暗色模式自检。',
          },
        ],
      },
      {
        id: 'backend-arch',
        title: '后端架构汇总',
        summary: '倒数第二层：API 规范、缓存与观测方案。',
        leaves: [
          {
            id: 'api-versioning',
            title: 'API 版本管理',
            updatedAt: '2026-04-09T08:00:00Z',
            content: '叶子正文：采用 /v1 路径策略，定义弃用窗口和兼容层。',
          },
        ],
      },
    ],
  },
  {
    id: 'research',
    title: 'AI 研究',
    updatedAt: '2026-04-11T05:45:00Z',
    groups: [
      {
        id: 'retrieval',
        title: '检索增强汇总',
        summary: '倒数第二层：索引构建、召回策略与评估基线。',
        leaves: [
          {
            id: 'embedding-choice',
            title: 'Embedding 模型选型',
            updatedAt: '2026-04-10T16:00:00Z',
            content: '叶子正文：关注语义质量、延迟、成本，并记录离线评测结果。',
          },
        ],
      },
    ],
  },
];

export function getSortedBranches() {
  return [...branchForest].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

export function getSummaryNode(id) {
  for (const branch of branchForest) {
    const found = branch.groups.find((group) => group.id === id);
    if (found) return { ...found, branch };
  }
  return null;
}

export function getLeafNode(id) {
  for (const branch of branchForest) {
    for (const group of branch.groups) {
      const found = group.leaves.find((leaf) => leaf.id === id);
      if (found) return { ...found, group, branch };
    }
  }
  return null;
}

export function searchNotes(keyword) {
  const query = keyword.trim().toLowerCase();
  if (!query) return [];

  const results = [];
  branchForest.forEach((branch) => {
    if (branch.title.toLowerCase().includes(query)) {
      results.push({
        type: 'branch',
        id: branch.id,
        title: branch.title,
        excerpt: `一级分支，最近更新：${new Date(branch.updatedAt).toLocaleString('zh-CN')}`,
      });
    }

    branch.groups.forEach((group) => {
      if (group.title.toLowerCase().includes(query) || group.summary.toLowerCase().includes(query)) {
        results.push({
          type: 'summary',
          id: group.id,
          title: group.title,
          excerpt: group.summary,
        });
      }

      group.leaves.forEach((leaf) => {
        if (leaf.title.toLowerCase().includes(query) || leaf.content.toLowerCase().includes(query)) {
          results.push({
            type: 'leaf',
            id: leaf.id,
            title: leaf.title,
            excerpt: leaf.content,
          });
        }
      });
    });
  });

  return results;
}
