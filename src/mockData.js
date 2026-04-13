export const treeData = {
  id: 'root',
  title: 'AI 学习与项目笔记',
  children: [
    {
      id: 'frontend',
      title: '前端',
      summary: '倒数第二层：沉淀组件、性能和工程化实践。',
      leaves: [
        {
          id: 'react-state',
          title: 'React 状态管理对比',
          content:
            '叶子节点正文示例：记录 useState / Zustand / Redux 的适用场景，以及移动端首屏性能注意事项。',
        },
        {
          id: 'mobile-layout',
          title: '移动端布局清单',
          content:
            '叶子节点正文示例：包含 44px 点击热区、底部安全区、字体缩放策略与深色模式检查。',
        },
      ],
    },
    {
      id: 'backend',
      title: '后端',
      summary: '倒数第二层：关注 API 设计、缓存和可观测性。',
      leaves: [
        {
          id: 'api-versioning',
          title: 'API 版本管理',
          content:
            '叶子节点正文示例：采用 /v1 路径策略，约定废弃窗口，记录兼容与迁移清单。',
        },
      ],
    },
  ],
};

export function getSummaryNode(id) {
  return treeData.children.find((item) => item.id === id);
}

export function getLeafNode(id) {
  for (const group of treeData.children) {
    const found = group.leaves.find((leaf) => leaf.id === id);
    if (found) {
      return { ...found, parent: group };
    }
  }
  return null;
}

export function searchNotes(keyword) {
  const query = keyword.trim().toLowerCase();
  if (!query) return [];

  const results = [];
  treeData.children.forEach((group) => {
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

  return results;
}
