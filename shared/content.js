// Shared placeholder content for all prototypes. Anything marked placeholder: true
// is not confirmed by the owner yet and must render visibly as a placeholder.
// WORK and MEMORY are separate worlds: never render them in the same scene or list.

export const site = {
  handle: 'Lunaria',
  intro: {
    zh: '自动化方向在读，做机器人，也用 AI 把想法做成东西。',
    en: 'Automation student. I build robots, and use AI to turn ideas into things.',
    placeholder: true,
  },
  links: { github: 'https://github.com/LunariaFlora', email: null },
};

export const sections = {
  work:    { zh: '作品', en: 'Work' },
  writing: { zh: '文字', en: 'Writing' },
  memory:  { zh: '记忆', en: 'Memory' },
};

// WORK — projects and competitions. Owner will choose the real ones later.
export const work = [
  { id: 'nuonota', kind: { zh: '创意编程', en: 'Creative coding' },
    title: { zh: '努昂诺塔 · 网页桌宠', en: 'Nuonota · Web Desk Pet' },
    summary: { zh: '拖动月灵，观察光带怎样跟上身体。', en: 'Drag the moon spirit and watch its ribbons catch up.' },
    href: '../pet/' },
  { id: 'w1', kind: { zh: '机器人竞赛', en: 'Robotics competition' }, title: { zh: '项目卡 01（占位）', en: 'Project 01 (placeholder)' }, placeholder: true },
  { id: 'w2', kind: { zh: 'AI 工具', en: 'AI tooling' },           title: { zh: '项目卡 02（占位）', en: 'Project 02 (placeholder)' }, placeholder: true },
  { id: 'w3', kind: { zh: '硬件与结构', en: 'Hardware' },           title: { zh: '项目卡 03（占位）', en: 'Project 03 (placeholder)' }, placeholder: true },
];

export const writing = [
  { id: 't1', title: { zh: '文章（占位）', en: 'Essay (placeholder)' }, placeholder: true },
];

// MEMORY — books, places, childhood worlds. Personal, not a résumé.
export const books = [
  { zh: '把时间当做朋友', en: 'Befriending Time', status: 'read' },
  { zh: '纳瓦尔宝典', en: 'The Almanack of Naval Ravikant', status: 'read' },
  { zh: '定投改变命运', en: 'Dollar-Cost Averaging Changed My Life', status: 'read' },
  { zh: '穷查理宝典', en: "Poor Charlie's Almanack", status: 'half' },
  { zh: '原则', en: 'Principles', status: 'started' },
  { zh: '认知觉醒', en: 'Cognitive Awakening', status: 'read' },
  { zh: '考试脑科学', en: 'The Brain Science of Exams', status: 'read' },
  { zh: '囚徒健身', en: 'Convict Conditioning', status: 'preface' },
];
export const bookStatus = {
  read:    { zh: '读完', en: 'finished' },
  half:    { zh: '读了一半，还在读', en: 'halfway, still reading' },
  started: { zh: '开了个头', en: 'just started' },
  preface: { zh: '读了前言，后面更像工具书', en: 'read the preface; the rest is a manual' },
};

export const places = {
  note: { zh: '这些地方大多是在还没有 AI 的年代去的。', en: 'Most of these trips happened before the AI era.' },
  groups: [
    { name: { zh: '海外与港岛', en: 'Abroad & islands' }, items: [
      { zh: '韩国 · 济州岛', en: 'Jeju, Korea' }, { zh: '新加坡', en: 'Singapore' }, { zh: '香港', en: 'Hong Kong' } ] },
    { name: { zh: '城市', en: 'Cities' }, items: [
      { zh: '北京', en: 'Beijing' }, { zh: '上海', en: 'Shanghai' }, { zh: '深圳', en: 'Shenzhen' }, { zh: '广东', en: 'Guangdong' },
      { zh: '厦门', en: 'Xiamen' }, { zh: '贵阳', en: 'Guiyang' }, { zh: '太原', en: 'Taiyuan' } ] },
    { name: { zh: '山与水', en: 'Mountains & water' }, items: [
      { zh: '云南 · 洱海', en: 'Erhai Lake, Yunnan' }, { zh: '青海湖', en: 'Qinghai Lake' }, { zh: '泰山', en: 'Mount Tai' },
      { zh: '嵩山', en: 'Mount Song' }, { zh: '白云山', en: 'Baiyun Mountain' },
      { zh: '长白山天池', en: 'Heaven Lake, Changbai', uncertain: true },
      { zh: '海南 · 天涯海角', en: 'Tianya Haijiao, Hainan', faded: true } ] },
    { name: { zh: '古迹', en: 'Old places' }, items: [
      { zh: '兵马俑', en: 'Terracotta Army' }, { zh: '清明上河园', en: 'Qingming Riverside Park' } ] },
  ],
};

// Childhood reading worlds. Render ONLY as original homage scenes (e.g. "an old castle
// library", "a detective's study"); never reproduce characters, logos or official art.
export const childhoodWorlds = [
  { id: 'castle',    zh: '古堡里的图书馆', en: 'A library inside an old castle', inspiredBy: '小时候读的魔法学校故事' },
  { id: 'detective', zh: '侦探事务所的阁楼', en: "A detective's attic", inspiredBy: '小时候读的少年侦探冒险' },
];
