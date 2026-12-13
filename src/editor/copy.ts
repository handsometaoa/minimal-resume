import type { Language } from "../types";

export interface EditorCopy {
  moveUp: string;
  moveDown: string;
  show: string;
  hide: string;
  remove: string;
  markdownBold: string;
  markdownItalic: string;
  markdownHeading: string;
  markdownList: string;
  markdownOrderedList: string;
  markdownIndent: string;
  markdownOutdent: string;
  markdownLink: string;
  markdownClear: string;
  markdownPreview: string;
  markdownEdit: string;
  markdownEmpty: string;
  markdownLinkTitle: string;
  markdownLinkDesc: string;
  markdownLinkText: string;
  markdownLinkUrl: string;
  markdownLinkInsert: string;
  markdownCancel: string;
  formatCount: (count: number) => string;
  profile: string;
  education: string;
  experience: string;
  projects: string;
  skills: string;
  customSections: string;
  profileSubtitle: string;
  addEducation: string;
  addExperience: string;
  addProject: string;
  addSkill: string;
  addCustom: string;
  themeTitle: string;
  themeSubtitle: string;
  resetTheme: string;
  resetThemeHint: string;
  stylePreset: string;
  themeColor: string;
  headingSize: string;
  baseFontSize: string;
  lineHeight: string;
  pageMargin: string;
  sectionSpacing: string;
  headerAlign: string;
  alignLeft: string;
  alignCenter: string;
  alignRight: string;
  avatarStyle: string;
  square: string;
  rounded: string;
  showAvatar: string;
  fullName: string;
  title: string;
  phone: string;
  email: string;
  website: string;
  location: string;
  age: string;
  gender: string;
  genderOptions: string[];
  ethnicity: string;
  politicalStatus: string;
  politicalStatusOptions: string[];
  selectPlaceholder: string;
  clearField: string;
  currentStatus: string;
  preferredCity: string;
  jobIntent: string;
  summary: string;
  avatarUpload: string;
  avatarPreview: string;
  avatarDelete: string;
  avatarInvalid: string;
  avatarReadError: string;
  avatarTitle: string;
  avatarSubtitle: string;
  avatarAdd: string;
  avatarChange: string;
  school: string;
  degree: string;
  major: string;
  dateRange: string;
  details: string;
  company: string;
  role: string;
  projectName: string;
  link: string;
  skillName: string;
  skillDetail: string;
  customTitle: string;
  customContent: string;
  workContent: string;
  projectContent: string;
}

export const editorCopy: Record<Language, EditorCopy> = {
  zh: {
    moveUp: "上移",
    moveDown: "下移",
    show: "显示",
    hide: "隐藏",
    remove: "删除",
    markdownBold: "粗体",
    markdownItalic: "斜体",
    markdownHeading: "标题",
    markdownList: "无序列表",
    markdownOrderedList: "数字列表",
    markdownIndent: "增加层级",
    markdownOutdent: "减少层级",
    markdownLink: "链接",
    markdownClear: "清除格式（未选中文字时清除全部）",
    markdownPreview: "预览",
    markdownEdit: "编辑",
    markdownEmpty: "暂无内容",
    markdownLinkTitle: "插入链接",
    markdownLinkDesc: "填写链接文字和地址，插入后会渲染为可点击链接。",
    markdownLinkText: "链接文字",
    markdownLinkUrl: "链接地址",
    markdownLinkInsert: "插入",
    markdownCancel: "取消",
    formatCount: (count) => `共 ${count} 项`,
    profile: "基本信息",
    education: "教育经历",
    experience: "工作经历",
    projects: "项目经历",
    skills: "技能标签",
    customSections: "自定义模块",
    profileSubtitle: "姓名、联系方式、求职意向等",
    addEducation: "新增教育经历",
    addExperience: "新增工作经历",
    addProject: "新增项目经历",
    addSkill: "新增技能标签",
    addCustom: "新增自定义模块",
    themeTitle: "版式微调",
    themeSubtitle: "字号、行距、页边距、模块间距与风格",
    resetTheme: "恢复默认",
    resetThemeHint: "恢复当前风格模板的默认设置",
    stylePreset: "风格模板",
    themeColor: "主题色",
    headingSize: "姓名字号",
    baseFontSize: "正文字号",
    lineHeight: "正文行距",
    pageMargin: "页边距",
    sectionSpacing: "模块间距",
    headerAlign: "基本信息对齐",
    alignLeft: "居左",
    alignCenter: "居中",
    alignRight: "居右",
    avatarStyle: "头像样式",
    square: "直角",
    rounded: "圆角",
    showAvatar: "显示头像",
    fullName: "姓名",
    title: "求职方向",
    phone: "电话",
    email: "邮箱",
    website: "个人网站",
    location: "现居城市",
    age: "年龄",
    gender: "性别",
    genderOptions: ["男", "女", "其他"],
    ethnicity: "民族",
    politicalStatus: "政治面貌",
    politicalStatusOptions: ["中共党员", "中共预备党员", "共青团员", "群众"],
    selectPlaceholder: "请选择",
    clearField: "清除",
    currentStatus: "当前状态",
    preferredCity: "意向城市",
    jobIntent: "求职意向",
    summary: "个人简介",
    avatarUpload: "本地上传头像",
    avatarPreview: "当前头像",
    avatarDelete: "删除",
    avatarInvalid: "请选择图片文件。",
    avatarReadError: "头像读取失败，请重试。",
    avatarTitle: "个人照片",
    avatarSubtitle: "选填 · 建议使用清晰的证件照",
    avatarAdd: "添加头像",
    avatarChange: "更换头像",
    school: "学校",
    degree: "学历",
    major: "专业",
    dateRange: "时间",
    details: "补充说明",
    company: "公司",
    role: "岗位",
    projectName: "项目名称",
    link: "链接",
    skillName: "标签名称",
    skillDetail: "详细说明",
    customTitle: "模块标题",
    customContent: "模块内容",
    workContent: "工作描述",
    projectContent: "项目描述",
  },
  en: {
    moveUp: "Up",
    moveDown: "Down",
    show: "Show",
    hide: "Hide",
    remove: "Delete",
    markdownBold: "Bold",
    markdownItalic: "Italic",
    markdownHeading: "Heading",
    markdownList: "Bullet list",
    markdownOrderedList: "Numbered list",
    markdownIndent: "Increase level",
    markdownOutdent: "Decrease level",
    markdownLink: "Link",
    markdownClear: "Clear formatting (all when nothing is selected)",
    markdownPreview: "Preview",
    markdownEdit: "Edit",
    markdownEmpty: "Nothing to preview yet",
    markdownLinkTitle: "Insert link",
    markdownLinkDesc: "Add link text and a URL; it will render as a clickable link.",
    markdownLinkText: "Link text",
    markdownLinkUrl: "Link URL",
    markdownLinkInsert: "Insert",
    markdownCancel: "Cancel",
    formatCount: (count) => `${count} items`,
    profile: "Profile",
    education: "Education",
    experience: "Experience",
    projects: "Projects",
    skills: "Skills",
    customSections: "Custom",
    profileSubtitle: "Name, contact info, and job target",
    addEducation: "Add Education",
    addExperience: "Add Experience",
    addProject: "Add Project",
    addSkill: "Add Skill",
    addCustom: "Add Custom Section",
    themeTitle: "Layout Settings",
    themeSubtitle: "Font size, line height, margins, spacing, and style",
    resetTheme: "Reset",
    resetThemeHint: "Reset the current style preset",
    stylePreset: "Style preset",
    themeColor: "Accent Color",
    headingSize: "Name Size",
    baseFontSize: "Body font size",
    lineHeight: "Line height",
    pageMargin: "Page margin",
    sectionSpacing: "Section Gap",
    headerAlign: "Header alignment",
    alignLeft: "Left",
    alignCenter: "Center",
    alignRight: "Right",
    avatarStyle: "Avatar Style",
    square: "Square",
    rounded: "Rounded",
    showAvatar: "Show Avatar",
    fullName: "Full Name",
    title: "Target Role",
    phone: "Phone",
    email: "Email",
    website: "Website",
    location: "Location",
    age: "Age",
    gender: "Gender",
    genderOptions: ["Male", "Female", "Other"],
    ethnicity: "Ethnicity",
    politicalStatus: "Political Status",
    politicalStatusOptions: [
      "CPC Member",
      "CPC Probationary Member",
      "CYL Member",
      "Masses",
    ],
    selectPlaceholder: "Select",
    clearField: "Clear",
    currentStatus: "Availability",
    preferredCity: "Preferred city",
    jobIntent: "Job Intent",
    summary: "Summary",
    avatarUpload: "Upload Avatar",
    avatarPreview: "Current Avatar",
    avatarDelete: "Delete",
    avatarInvalid: "Please select an image file.",
    avatarReadError: "Unable to read the selected file.",
    avatarTitle: "Profile photo",
    avatarSubtitle: "Optional · A clear ID-style photo works best",
    avatarAdd: "Add photo",
    avatarChange: "Change photo",
    school: "School",
    degree: "Degree",
    major: "Major",
    dateRange: "Date Range",
    details: "Details",
    company: "Company",
    role: "Role",
    projectName: "Project Name",
    link: "Link",
    skillName: "Skill",
    skillDetail: "Details",
    customTitle: "Section Title",
    customContent: "Section Content",
    workContent: "Work Content",
    projectContent: "Project Content",
  },
};
