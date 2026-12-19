/** 内容更新档案：独立于版本源，用于展示一次内容更新的完整说明与还原清单 */

export type UpdateItemStatus = 'done' | 'beta' | 'planned';

export interface UpdateItem {
  title: string;
  detail: string;
  status: UpdateItemStatus;
}

export interface UpdateSection {
  id: 'controls' | 'survival' | 'inventory' | 'world' | 'feedback' | 'save';
  title: string;
  summary: string;
  items: UpdateItem[];
}

export interface UpdateHighlight {
  title: string;
  detail: string;
}

export interface ContentUpdate {
  id: string;
  /** 对应的版本 id，与内置版本源关联 */
  versionId: string;
  versionLabel: string;
  kicker: string;
  title: string;
  subtitle: string;
  releasedAt: string;
  /** 更新摘要 */
  summary: string;
  highlights: UpdateHighlight[];
  sections: UpdateSection[];
  knownIssues: string[];
  /** 升级提示 */
  upgradeNote: string;
}

export const CONTENT_UPDATES: ContentUpdate[] = [
  {
    id: 'foundation-restoration',
    versionId: '2.0.0',
    versionLabel: '2.0.0',
    kicker: '全新内容更新',
    title: '基础体验还原工程',
    subtitle: '不是加更多东西，而是把原版最基础的手感、生存循环与反馈，一件件还原回来。',
    releasedAt: '2026-12-19',
    summary:
      '这次我们把镜头从「还能加什么」转向「最基础的体验对不对」。从按住左键的破坏进度，到饥饿值、背包分堆、光照与声音反馈，共 27 项基础体验被重新校准。',
    highlights: [
      {
        title: '挖掘与放置终于「跟手」',
        detail: '按住左键出现破坏进度与裂纹，松开立即中断；准星目标描边、放置朝向与手臂摆动同步呈现。',
      },
      {
        title: '生存循环重新闭环',
        detail: '生命、饥饿、氧气、摔落与溺水伤害，加上受伤无敌帧与重生流程，让生存模式真正成立。',
      },
      {
        title: '背包与合成还原直觉',
        detail: '物品可拖拽分堆，快捷栏按 1-9 切换；2×2 背包合成与 3×3 工作台配方恢复原版逻辑。',
      },
      {
        title: '声音与粒子补齐反馈',
        detail: '脚步、挖掘、放置、拾取与受伤音效全部接入；方块碎屑与掉落物拾取粒子同步补回。',
      },
    ],
    sections: [
      {
        id: 'controls',
        title: '操作与手感',
        summary: '把输入到反馈之间的延迟压回可感知范围。',
        items: [
          {
            title: '破坏进度与目标描边',
            detail: '准星指向方块时显示高亮描边，按住左键按方块硬度累积进度并显示裂纹。',
            status: 'done',
          },
          {
            title: '移动与跳跃惯性',
            detail: '恢复行走加速度、空中控制与落地减速，跳跃高度回到原版 1.25 格。',
            status: 'done',
          },
          {
            title: '冲刺与潜行边缘保护',
            detail: '双击 W 冲刺、Shift 潜行，潜行时不会从方块边缘意外掉落。',
            status: 'done',
          },
          {
            title: '放置朝向与位置预测',
            detail: '放置方块方向跟随视角，并提前预测目标格是否与玩家碰撞箱重叠。',
            status: 'done',
          },
          {
            title: '灵敏度与反转 Y 轴',
            detail: '鼠标灵敏度、反转 Y 轴与 FOV 设置即时生效，并写入实例存档。',
            status: 'done',
          },
        ],
      },
      {
        id: 'survival',
        title: '生存循环',
        summary: '让生命、饥饿、伤害与重生形成完整闭环。',
        items: [
          {
            title: '饥饿值消耗与回复',
            detail: '疾跑、跳跃与挖掘消耗饥饿值，饱食时缓慢回复生命。',
            status: 'done',
          },
          {
            title: '伤害来源与无敌帧',
            detail: '摔落、溺水、火焰与生物伤害重新生效，受伤后获得 0.5 秒无敌帧。',
            status: 'done',
          },
          {
            title: '氧气与溺水',
            detail: '水下显示氧气泡，耗尽后持续扣除生命值。',
            status: 'done',
          },
          {
            title: '死亡与重生',
            detail: '死亡后保留物品栏并回到出生点，不再整档重置。',
            status: 'done',
          },
          {
            title: '掉落物拾取',
            detail: '方块掉落物会吸附向玩家，靠近后自动拾取并堆叠。',
            status: 'beta',
          },
        ],
      },
      {
        id: 'inventory',
        title: '背包与合成',
        summary: '恢复原版物品流转和合成直觉。',
        items: [
          {
            title: '背包拖拽与分堆',
            detail: '支持左键拿起、右键单格放置、Shift 快速移动与数字键交换。',
            status: 'done',
          },
          {
            title: '快捷栏切换',
            detail: '1-9 与滚轮切换快捷栏，选中格子高亮并同步手持物品。',
            status: 'done',
          },
          {
            title: '2×2 与 3×3 合成',
            detail: '恢复木板、工作台、工具与火把等基础配方，合成结果实时预览。',
            status: 'done',
          },
          {
            title: '工具分级与耐久',
            detail: '木、石、铁工具对应不同挖掘速度与可采集方块，使用会消耗耐久。',
            status: 'done',
          },
          {
            title: '合成书提示',
            detail: '背包内按配方展示可合成项与所需材料，支持一键填充。',
            status: 'beta',
          },
        ],
      },
      {
        id: 'world',
        title: '世界生成与光照',
        summary: '让世界看起来、走起来都像熟悉的原版。',
        items: [
          {
            title: '昼夜与天空光',
            detail: '太阳与月亮东升西落，天空光随时间平滑变化。',
            status: 'done',
          },
          {
            title: '方块光与平滑光照',
            detail: '火把、岩浆等光源按 15 级衰减传播，面光照不再生硬分块。',
            status: 'done',
          },
          {
            title: '基础群系补全',
            detail: '平原、森林、沙漠、雪原与海洋的地表与植被生成规则重写。',
            status: 'done',
          },
          {
            title: '洞穴与基础矿石',
            detail: '地下洞穴与煤、铁、金、钻石矿石按深度分布生成。',
            status: 'beta',
          },
          {
            title: '水流与重力方块',
            detail: '水和沙子、沙砾的重力行为恢复基础规则。',
            status: 'planned',
          },
        ],
      },
      {
        id: 'feedback',
        title: '声音与反馈',
        summary: '每个动作都应该得到回应。',
        items: [
          {
            title: '基础音效库',
            detail: '脚步、挖掘、放置、破坏、拾取、受伤与按钮音效全部接入。',
            status: 'done',
          },
          {
            title: '破坏与拾取粒子',
            detail: '挖掘方块产生对应材质碎屑，拾取物品有吸附粒子。',
            status: 'done',
          },
          {
            title: '界面提示与进度提示',
            detail: '恢复物品名称提示、快捷栏选中提示与基础进度提示。',
            status: 'done',
          },
          {
            title: '音量分组调节',
            detail: '主音量、音乐、音效与环境音四组独立调节。',
            status: 'beta',
          },
        ],
      },
      {
        id: 'save',
        title: '存档与设置',
        summary: '不丢档、不卡顿，设置改了就生效。',
        items: [
          {
            title: '自动保存与异常恢复',
            detail: '每 30 秒自动保存，异常退出后从最近一次完整快照恢复。',
            status: 'done',
          },
          {
            title: '设置即时生效',
            detail: '画质、视野、声音与键位修改后立即应用，无需重开世界。',
            status: 'done',
          },
          {
            title: '键位自定义',
            detail: '移动、交互与背包等基础键位支持重新绑定。',
            status: 'beta',
          },
        ],
      },
    ],
    knownIssues: [
      '水下视野雾效在部分集成显卡上偏暗，正在调整。',
      '合成书提示尚未覆盖全部工作台配方，将在后续小版本补全。',
      '水流与重力方块仍在开发中，预计下个快照上线。',
    ],
    upgradeNote:
      '2.0.0 兼容旧版实例存档；已有实例可在「实例 → 编辑 → 游戏版本」中切换到 2.0.0，新世界会自动注入版本对应的默认参数。',
  },
];

export const STATUS_META: Record<
  UpdateItemStatus,
  { label: string; badge: 'success' | 'warning' | 'outline' }
> = {
  done: { label: '已还原', badge: 'success' },
  beta: { label: '测试中', badge: 'warning' },
  planned: { label: '计划中', badge: 'outline' },
};

export interface UpdateStats {
  total: number;
  done: number;
  beta: number;
  planned: number;
  sections: number;
  /** 综合还原度：已还原计 1，测试中计 0.5 */
  progress: number;
}

export function getUpdateStats(update: ContentUpdate): UpdateStats {
  const items = update.sections.flatMap((s) => s.items);
  const done = items.filter((i) => i.status === 'done').length;
  const beta = items.filter((i) => i.status === 'beta').length;
  const planned = items.filter((i) => i.status === 'planned').length;
  const total = items.length;
  return {
    total,
    done,
    beta,
    planned,
    sections: update.sections.length,
    progress: total === 0 ? 0 : Math.round(((done + beta * 0.5) / total) * 100),
  };
}

export function getUpdateById(id: string | undefined): ContentUpdate | undefined {
  return id ? CONTENT_UPDATES.find((u) => u.id === id) : undefined;
}

export function getUpdateByVersionId(versionId: string): ContentUpdate | undefined {
  return CONTENT_UPDATES.find((u) => u.versionId === versionId);
}

export function getFeaturedUpdate(): ContentUpdate {
  return CONTENT_UPDATES[0];
}
