// 瑞吉外卖管理系统 - 期末课程设计报告 PPT
// 完全使用真实实机截图,无任何 AI 生成内容
const pptxgen = require("pptxgenjs");

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE"; // 16:9
pptx.title = "瑞吉外卖管理系统 - 期末课程设计报告";
pptx.author = "课程设计";
pptx.company = "瑞吉外卖项目";

// ========== 主题色 ==========
const C = {
  primary: "409EFF",      // Element UI 主色
  primaryDark: "1E88E5",
  primaryLight: "ECF5FF",
  accent: "FFC107",       // 移动端黄
  accentDark: "FFA000",
  success: "67C23A",
  danger: "F56C6C",
  warning: "E6A23C",
  info: "909399",
  dark: "2C3E50",
  dark2: "1F2937",
  text: "303133",
  subtext: "606266",
  border: "DCDFE6",
  bg: "F5F7FA",
  bg2: "FAFBFC",
  white: "FFFFFF",
  rowAlt: "F8FAFC",
  sidebar: "304156",
  sidebarActive: "263445",
};

const FONT_CN = "Microsoft YaHei";
const FONT_EN = "Calibri";
const SCREENSHOT_DIR = "d:/桌面/reggie/report-ppt/screenshots/";

const TOTAL = 23;
let slideNo = 0;

// ========== 通用辅助函数 ==========
function addPageHeader(slide, sectionName) {
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0, y: 0, w: 13.33, h: 0.05,
    fill: { color: C.primary }, line: { color: C.primary, width: 0 }
  });
  if (sectionName) {
    slide.addText(sectionName, {
      x: 0.4, y: 0.12, w: 6, h: 0.3,
      fontSize: 10, fontFace: FONT_CN, color: C.subtext, align: "left"
    });
  }
  slide.addText("瑞吉外卖管理系统 · 期末报告", {
    x: 6.5, y: 0.12, w: 6.4, h: 0.3,
    fontSize: 10, fontFace: FONT_CN, color: C.subtext, align: "right"
  });
  slide.addText(`${slideNo} / ${TOTAL}`, {
    x: 0.4, y: 7.1, w: 2, h: 0.3,
    fontSize: 9, fontFace: FONT_EN, color: C.subtext, align: "left"
  });
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0, y: 7.45, w: 13.33, h: 0.05,
    fill: { color: C.primary }, line: { color: C.primary, width: 0 }
  });
}

function addSlideTitle(slide, title, subtitle) {
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0.4, y: 0.55, w: 0.12, h: 0.55,
    fill: { color: C.primary }, line: { color: C.primary, width: 0 }
  });
  slide.addText(title, {
    x: 0.65, y: 0.5, w: 10, h: 0.65,
    fontSize: 26, fontFace: FONT_CN, color: C.dark, bold: true, valign: "middle"
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.65, y: 1.1, w: 12, h: 0.3,
      fontSize: 12, fontFace: FONT_CN, color: C.subtext, italic: true
    });
  }
}

// ========== Slide 1: 封面 ==========
slideNo++;
{
  const s = pptx.addSlide();
  s.background = { color: C.dark };
  // 装饰圆
  s.addShape(pptx.shapes.OVAL, {
    x: -1.5, y: 4.5, w: 5, h: 5,
    fill: { color: C.primary, transparency: 70 }, line: { color: C.primary, width: 0 }
  });
  s.addShape(pptx.shapes.OVAL, {
    x: 10, y: -1, w: 4.5, h: 4.5,
    fill: { color: C.accent, transparency: 75 }, line: { color: C.accent, width: 0 }
  });
  s.addShape(pptx.shapes.OVAL, {
    x: 9, y: 5, w: 3, h: 3,
    fill: { color: C.primary, transparency: 80 }, line: { color: C.primary, width: 0 }
  });
  // 顶部标签
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 0.8, y: 0.7, w: 1.2, h: 0.04,
    fill: { color: C.accent }, line: { color: C.accent, width: 0 }
  });
  s.addText("FINAL REPORT · 2026", {
    x: 0.8, y: 0.85, w: 6, h: 0.3,
    fontSize: 11, fontFace: FONT_EN, color: C.accent, bold: true, charSpacing: 4
  });
  // 主标题
  s.addText("瑞吉外卖管理系统", {
    x: 0.8, y: 1.5, w: 12, h: 1.0,
    fontSize: 48, fontFace: FONT_CN, color: C.white, bold: true
  });
  s.addText("Reggie Take-Out · 课程设计报告", {
    x: 0.8, y: 2.55, w: 12, h: 0.5,
    fontSize: 20, fontFace: FONT_CN, color: "B0BEC5", italic: true
  });
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 0.8, y: 3.3, w: 0.6, h: 0.04,
    fill: { color: C.accent }, line: { color: C.accent, width: 0 }
  });
  s.addText("基于 Spring Boot + MyBatis-Plus + Vue + Element UI 的全栈外卖应用", {
    x: 0.8, y: 3.5, w: 12, h: 0.5,
    fontSize: 16, fontFace: FONT_CN, color: "ECEFF1"
  });
  // 信息块
  const infoY = 5.4;
  const infoItems = [
    ["课程名称", "Java EE 企业级应用开发"],
    ["项目类型", "B/S 架构 · 前后端分离"],
    ["技术栈", "Spring Boot 2.4 / Vue 2 / MySQL 8"],
  ];
  infoItems.forEach((it, i) => {
    const ix = 0.8 + i * 4.1;
    s.addText(it[0].toUpperCase(), {
      x: ix, y: infoY, w: 3.8, h: 0.3,
      fontSize: 10, fontFace: FONT_EN, color: C.accent, charSpacing: 3, bold: true
    });
    s.addText(it[1], {
      x: ix, y: infoY + 0.35, w: 3.8, h: 0.4,
      fontSize: 14, fontFace: FONT_CN, color: C.white
    });
  });
  // 底部信息
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 0, y: 6.9, w: 13.33, h: 0.6,
    fill: { color: "000000", transparency: 50 }, line: { color: "000000", width: 0 }
  });
  s.addText("汇报人:[姓名]    ·    学号:[学号]    ·    指导教师:[教师姓名]", {
    x: 0.8, y: 6.9, w: 12, h: 0.6,
    fontSize: 12, fontFace: FONT_CN, color: C.white, valign: "middle"
  });
}

// ========== Slide 2: 目录 ==========
slideNo++;
{
  const s = pptx.addSlide();
  s.background = { color: C.white };
  addPageHeader(s, "目  录");
  s.addText("CONTENTS", {
    x: 0.8, y: 0.7, w: 4, h: 0.4,
    fontSize: 14, fontFace: FONT_EN, color: C.accent, bold: true, charSpacing: 6
  });
  s.addText("目  录", {
    x: 0.8, y: 1.05, w: 6, h: 0.7,
    fontSize: 36, fontFace: FONT_CN, color: C.dark, bold: true
  });
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 0.8, y: 1.85, w: 0.6, h: 0.05,
    fill: { color: C.accent }, line: { color: C.accent, width: 0 }
  });
  s.addShape(pptx.shapes.OVAL, {
    x: 10.5, y: 0.5, w: 2.5, h: 2.5,
    fill: { color: C.primaryLight }, line: { color: C.primaryLight, width: 0 }
  });
  s.addText("23", {
    x: 10.5, y: 0.7, w: 2.5, h: 1.2,
    fontSize: 72, fontFace: FONT_EN, color: C.primary, bold: true, align: "center", valign: "middle"
  });
  s.addText("SLIDES", {
    x: 10.5, y: 1.9, w: 2.5, h: 0.4,
    fontSize: 12, fontFace: FONT_EN, color: C.primary, charSpacing: 4, align: "center"
  });
  const items = [
    ["01", "项目概述", "Project Overview"],
    ["02", "技术栈与开发环境", "Technology Stack"],
    ["03", "系统架构设计", "System Architecture"],
    ["04", "数据库设计", "Database Design"],
    ["05", "外卖管理端 · 功能展示", "Admin Panel Demo"],
    ["06", "顾客点餐端 · 功能展示", "Customer App Demo"],
    ["07", "核心技术亮点", "Key Highlights"],
    ["08", "项目总结与展望", "Summary & Outlook"],
  ];
  const colW = 5.8, rowH = 0.55;
  items.forEach((it, i) => {
    const col = i < 4 ? 0 : 1;
    const row = i < 4 ? i : i - 4;
    const ix = 0.8 + col * 6.4, iy = 2.5 + row * (rowH + 0.3);
    s.addText(it[0], {
      x: ix, y: iy, w: 0.7, h: rowH,
      fontSize: 28, fontFace: FONT_EN, color: C.accent, bold: true, valign: "middle"
    });
    s.addShape(pptx.shapes.RECTANGLE, {
      x: ix + 0.75, y: iy + 0.1, w: 0.02, h: rowH - 0.2,
      fill: { color: C.border }, line: { color: C.border, width: 0 }
    });
    s.addText(it[1], {
      x: ix + 0.9, y: iy, w: colW - 0.9, h: 0.32,
      fontSize: 14, fontFace: FONT_CN, color: C.dark, bold: true, valign: "middle"
    });
    s.addText(it[2], {
      x: ix + 0.9, y: iy + 0.3, w: colW - 0.9, h: 0.25,
      fontSize: 9, fontFace: FONT_EN, color: C.subtext, italic: true
    });
  });
}

// ========== Slide 3: 项目概述 ==========
slideNo++;
{
  const s = pptx.addSlide();
  s.background = { color: C.white };
  addPageHeader(s, "01 · 项目概述");
  addSlideTitle(s, "项目概述", "Project Overview");
  s.addText("瑞吉外卖管理系统是一款面向餐饮商家的全栈式外卖业务平台,提供后台商家管理端与移动端用户点餐应用,覆盖菜品 / 套餐管理、订单流转、在线支付、地址簿等核心业务场景,采用前后端分离架构,职责清晰、易于扩展。", {
    x: 0.6, y: 1.7, w: 7.0, h: 1.5,
    fontSize: 13, fontFace: FONT_CN, color: C.text, paraSpaceAfter: 6, lineSpacingMultiple: 1.5
  });
  // 项目亮点卡片
  const cards = [
    { icon: "🏪", t: "B/S 架构", d: "前后端完全分离,职责清晰" },
    { icon: "📱", t: "双端覆盖", d: "管理后台 + 移动端 H5" },
    { icon: "💳", t: "在线支付", d: "对接支付宝沙箱支付" },
    { icon: "📊", t: "数据可视化", d: "ECharts 实时统计图表" },
  ];
  cards.forEach((c, i) => {
    const cx = 0.6 + (i % 2) * 3.4, cy = 3.5 + Math.floor(i / 2) * 1.4;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: cx, y: cy, w: 3.2, h: 1.2, rectRadius: 0.06,
      fill: { color: C.bg2 }, line: { color: C.border, width: 0.75 }
    });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: cx, y: cy, w: 0.1, h: 1.2, rectRadius: 0.04,
      fill: { color: C.primary }, line: { color: C.primary, width: 0 }
    });
    s.addText(c.icon, {
      x: cx + 0.2, y: cy + 0.15, w: 0.5, h: 0.5,
      fontSize: 22, valign: "middle"
    });
    s.addText(c.t, {
      x: cx + 0.75, y: cy + 0.15, w: 2.3, h: 0.4,
      fontSize: 14, fontFace: FONT_CN, color: C.dark, bold: true, valign: "middle"
    });
    s.addText(c.d, {
      x: cx + 0.75, y: cy + 0.55, w: 2.3, h: 0.55,
      fontSize: 10, fontFace: FONT_CN, color: C.subtext, valign: "top"
    });
  });
  // 右侧:项目数据
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 8.0, y: 1.7, w: 4.9, h: 5.2, rectRadius: 0.1,
    fill: { color: C.dark }, line: { color: C.dark, width: 0 }
  });
  s.addText("项目数据", {
    x: 8.2, y: 1.85, w: 4.5, h: 0.4,
    fontSize: 16, fontFace: FONT_CN, color: C.white, bold: true
  });
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 8.2, y: 2.3, w: 0.4, h: 0.03,
    fill: { color: C.accent }, line: { color: C.accent, width: 0 }
  });
  const stats = [
    { v: "6", l: "管理端模块" },
    { v: "60+", l: "REST 接口" },
    { v: "11", l: "数据表" },
    { v: "10K+", l: "代码行" },
  ];
  stats.forEach((st, i) => {
    const cx = 8.2 + (i % 2) * 2.3, cy = 2.6 + Math.floor(i / 2) * 1.4;
    s.addText(st.v, {
      x: cx, y: cy, w: 2.1, h: 0.7,
      fontSize: 30, fontFace: FONT_EN, color: C.accent, bold: true, valign: "middle"
    });
    s.addText(st.l, {
      x: cx, y: cy + 0.7, w: 2.1, h: 0.4,
      fontSize: 12, fontFace: FONT_CN, color: "B0BEC5"
    });
  });
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 8.2, y: 5.7, w: 4.5, h: 0.02,
    fill: { color: "607D8B" }, line: { color: "607D8B", width: 0 }
  });
  s.addText("开发周期 · 4 周", {
    x: 8.2, y: 5.85, w: 4.5, h: 0.3,
    fontSize: 11, fontFace: FONT_CN, color: "B0BEC5"
  });
  s.addText("团队规模 · 单人独立开发", {
    x: 8.2, y: 6.2, w: 4.5, h: 0.3,
    fontSize: 11, fontFace: FONT_CN, color: "B0BEC5"
  });
  s.addText("测试覆盖 · 功能测试 + 接口联调", {
    x: 8.2, y: 6.55, w: 4.5, h: 0.3,
    fontSize: 11, fontFace: FONT_CN, color: "B0BEC5"
  });
}

// ========== Slide 4: 技术栈 ==========
slideNo++;
{
  const s = pptx.addSlide();
  s.background = { color: C.white };
  addPageHeader(s, "02 · 技术栈与开发环境");
  addSlideTitle(s, "技术栈与开发环境", "Technology Stack & Dev Environment");
  const stacks = [
    {
      title: "后端 (Backend)",
      icon: "⚙",
      color: C.primary,
      items: [
        ["Java 17", "开发语言"],
        ["Spring Boot 2.4.5", "应用框架"],
        ["MyBatis-Plus 3.4.2", "ORM 框架"],
        ["MySQL 8.0", "关系型数据库"],
        ["Druid", "数据库连接池"],
        ["Lombok / FastJSON", "工具库"]
      ]
    },
    {
      title: "管理端前端 (Admin)",
      icon: "🖥",
      color: C.success,
      items: [
        ["Vue 2.x", "前端框架"],
        ["Element UI 2.x", "UI 组件库"],
        ["ECharts 5.x", "数据可视化"],
        ["Axios", "HTTP 客户端"],
        ["Vue Router", "路由管理"],
        ["Maven 3.8", "构建工具"]
      ]
    },
    {
      title: "移动端 (Mobile H5)",
      icon: "📱",
      color: C.accentDark,
      items: [
        ["Vue 2.x + Vant UI", "前端框架"],
        ["HTML5 / CSS3", "页面与样式"],
        ["高德地图 JS API", "地图定位"],
        ["支付宝 SDK", "在线支付"],
        ["localStorage", "本地缓存"],
        ["Git 2.x", "版本控制"]
      ]
    }
  ];
  stacks.forEach((st, i) => {
    const x = 0.4 + i * 4.35, y = 1.7, w = 4.15, h = 5.2;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y, w, h, rectRadius: 0.08,
      fill: { color: C.white }, line: { color: C.border, width: 0.75 },
      shadow: { type: "outer", blur: 8, offset: 2, color: "00000010", angle: 90, opacity: 0.08 }
    });
    s.addShape(pptx.shapes.RECTANGLE, {
      x, y, w, h: 0.55, rectRadius: 0.08,
      fill: { color: st.color }, line: { color: st.color, width: 0 }
    });
    s.addShape(pptx.shapes.RECTANGLE, {
      x, y: y + 0.3, w, h: 0.25,
      fill: { color: st.color }, line: { color: st.color, width: 0 }
    });
    s.addText(st.icon, {
      x: x + 0.2, y: y + 0.1, w: 0.5, h: 0.4,
      fontSize: 18, color: C.white, valign: "middle"
    });
    s.addText(st.title, {
      x: x + 0.7, y: y + 0.05, w: w - 0.7, h: 0.5,
      fontSize: 15, fontFace: FONT_CN, color: C.white, bold: true, valign: "middle"
    });
    st.items.forEach((it, j) => {
      const iy = y + 0.85 + j * 0.65;
      s.addShape(pptx.shapes.OVAL, {
        x: x + 0.25, y: iy + 0.15, w: 0.12, h: 0.12,
        fill: { color: st.color }, line: { color: st.color, width: 0 }
      });
      s.addText(it[0], {
        x: x + 0.45, y: iy, w: w - 0.55, h: 0.32,
        fontSize: 13, fontFace: FONT_CN, color: C.dark, bold: true, valign: "middle"
      });
      s.addText(it[1], {
        x: x + 0.45, y: iy + 0.3, w: w - 0.55, h: 0.25,
        fontSize: 9, fontFace: FONT_CN, color: C.subtext
      });
    });
  });
  s.addText("开发工具:IntelliJ IDEA 2024  ·  Navicat 16  ·  VS Code  ·  Postman  ·  Maven 3.8  ·  Git 2.x", {
    x: 0.4, y: 7.05, w: 12.5, h: 0.3,
    fontSize: 10, fontFace: FONT_CN, color: C.subtext, italic: true, align: "center"
  });
}

// ========== Slide 5: 系统架构 ==========
slideNo++;
{
  const s = pptx.addSlide();
  s.background = { color: C.white };
  addPageHeader(s, "03 · 系统架构设计");
  addSlideTitle(s, "系统架构设计", "System Architecture");
  const layers = [
    { y: 5.5, h: 0.7, color: "E3F2FD", title: "数据层 (Data Layer)", items: "MySQL 8.0  ·  Druid 连接池  ·  本地图片资源" },
    { y: 4.7, h: 0.7, color: "BBDEFB", title: "持久层 (Persistence)", items: "MyBatis-Plus 3.4.2  ·  通用 CRUD  ·  分页插件  ·  LambdaQuery" },
    { y: 3.9, h: 0.7, color: "90CAF9", title: "业务层 (Service)", items: "User / Dish / Setmeal / Order / AddressBook / Category / ShoppingCart" },
    { y: 3.1, h: 0.7, color: "64B5F6", title: "控制层 (Controller)", items: "REST 风格  ·  统一返回 R<T>  ·  全局异常处理  ·  登录拦截 Filter" },
    { y: 2.3, h: 0.7, color: "42A5F5", title: "接口层 (API)", items: "/employee  /category  /dish  /setmeal  /order  /shoppingCart  /addressBook  /user" },
  ];
  layers.forEach((l) => {
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 0.6, y: l.y, w: 7.5, h: l.h, rectRadius: 0.05,
      fill: { color: l.color }, line: { color: "1976D2", width: 0.5 }
    });
    s.addText(l.title, {
      x: 0.8, y: l.y, w: 3, h: l.h,
      fontSize: 13, fontFace: FONT_CN, color: C.dark, bold: true, valign: "middle"
    });
    s.addText(l.items, {
      x: 3.5, y: l.y, w: 4.5, h: l.h,
      fontSize: 10, fontFace: FONT_CN, color: "1A237E", valign: "middle"
    });
  });
  // 右侧:客户端
  s.addText("客户端", {
    x: 8.5, y: 1.6, w: 4.5, h: 0.3,
    fontSize: 11, fontFace: FONT_CN, color: C.subtext, bold: true, align: "center"
  });
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 8.5, y: 2.0, w: 2.1, h: 1.5, rectRadius: 0.05,
    fill: { color: "E8F5E9" }, line: { color: C.success, width: 0.5 }
  });
  s.addText("🖥", { x: 8.5, y: 2.1, w: 2.1, h: 0.4, fontSize: 22, align: "center", valign: "middle" });
  s.addText("外卖管理端", { x: 8.5, y: 2.55, w: 2.1, h: 0.3, fontSize: 12, fontFace: FONT_CN, color: C.dark, bold: true, align: "center" });
  s.addText("Vue + Element UI", { x: 8.5, y: 2.85, w: 2.1, h: 0.3, fontSize: 9, fontFace: FONT_CN, color: C.subtext, align: "center" });
  s.addText("员工/菜品/订单管理", { x: 8.5, y: 3.15, w: 2.1, h: 0.3, fontSize: 9, fontFace: FONT_CN, color: C.subtext, align: "center" });
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 10.9, y: 2.0, w: 2.1, h: 1.5, rectRadius: 0.05,
    fill: { color: "FFF8E1" }, line: { color: C.accentDark, width: 0.5 }
  });
  s.addText("📱", { x: 10.9, y: 2.1, w: 2.1, h: 0.4, fontSize: 22, align: "center", valign: "middle" });
  s.addText("顾客点餐端", { x: 10.9, y: 2.55, w: 2.1, h: 0.3, fontSize: 12, fontFace: FONT_CN, color: C.dark, bold: true, align: "center" });
  s.addText("Vue + Vant UI", { x: 10.9, y: 2.85, w: 2.1, h: 0.3, fontSize: 9, fontFace: FONT_CN, color: C.subtext, align: "center" });
  s.addText("点餐/支付/订单查询", { x: 10.9, y: 3.15, w: 2.1, h: 0.3, fontSize: 9, fontFace: FONT_CN, color: C.subtext, align: "center" });
  s.addShape(pptx.shapes.LINE, {
    x: 10.75, y: 3.5, w: 0, h: 0.4,
    line: { color: C.subtext, width: 1.5, endArrowType: "triangle" }
  });
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 8.5, y: 4.0, w: 4.5, h: 1.3, rectRadius: 0.05,
    fill: { color: C.bg2 }, line: { color: C.border, width: 0.5 }
  });
  s.addText("前后端分离 ·  RESTful API", {
    x: 8.5, y: 4.1, w: 4.5, h: 0.4,
    fontSize: 13, fontFace: FONT_CN, color: C.dark, bold: true, align: "center"
  });
  s.addText("Axios + JSON  ·  Token 鉴权  ·  CORS 跨域", {
    x: 8.5, y: 4.5, w: 4.5, h: 0.3,
    fontSize: 10, fontFace: FONT_CN, color: C.subtext, align: "center"
  });
  s.addText("统一响应格式: R<T> { code, msg, data, map }", {
    x: 8.5, y: 4.85, w: 4.5, h: 0.3,
    fontSize: 10, fontFace: FONT_EN, color: C.subtext, align: "center", italic: true
  });
  s.addText("部署:本地 Tomcat 嵌入式启动  ·  静态资源通过 WebMvcConfig 映射  ·  本地路径注入", {
    x: 0.6, y: 6.7, w: 12.5, h: 0.3,
    fontSize: 10, fontFace: FONT_CN, color: C.subtext, italic: true, align: "center"
  });
}

// ========== Slide 6: 数据库设计 ==========
slideNo++;
{
  const s = pptx.addSlide();
  s.background = { color: C.white };
  addPageHeader(s, "04 · 数据库设计");
  addSlideTitle(s, "数据库设计", "Database Design (11 Tables)");
  // 左侧:表卡片网格
  s.addText("核心实体关系 (ER)", {
    x: 0.5, y: 1.65, w: 6, h: 0.3,
    fontSize: 13, fontFace: FONT_CN, color: C.dark, bold: true
  });
  const tables = [
    { n: "employee", d: "员工", c: C.primary },
    { n: "user", d: "C端用户", c: C.primary },
    { n: "category", d: "分类", c: C.success },
    { n: "dish", d: "菜品", c: C.success },
    { n: "dish_flavor", d: "菜品口味", c: C.success },
    { n: "setmeal", d: "套餐", c: C.warning },
    { n: "setmeal_dish", d: "套餐菜品", c: C.warning },
    { n: "shopping_cart", d: "购物车", c: C.danger },
    { n: "orders", d: "订单", c: C.danger },
    { n: "order_detail", d: "订单详情", c: C.danger },
    { n: "address_book", d: "地址簿", c: C.info },
  ];
  tables.forEach((t, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 0.5 + col * 1.55, y = 2.05 + row * 1.15;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y, w: 1.45, h: 1.0, rectRadius: 0.05,
      fill: { color: C.white }, line: { color: t.c, width: 1 }
    });
    s.addShape(pptx.shapes.RECTANGLE, {
      x, y, w: 1.45, h: 0.3, rectRadius: 0.05,
      fill: { color: t.c }, line: { color: t.c, width: 0 }
    });
    s.addShape(pptx.shapes.RECTANGLE, {
      x, y: y + 0.15, w: 1.45, h: 0.15,
      fill: { color: t.c }, line: { color: t.c, width: 0 }
    });
    s.addText(t.n, {
      x, y, w: 1.45, h: 0.3,
      fontSize: 10, fontFace: FONT_EN, color: C.white, bold: true, align: "center", valign: "middle"
    });
    s.addText(t.d, {
      x, y: y + 0.35, w: 1.45, h: 0.3,
      fontSize: 12, fontFace: FONT_CN, color: C.dark, bold: true, align: "center", valign: "middle"
    });
    s.addText("TABLE", {
      x, y: y + 0.65, w: 1.45, h: 0.3,
      fontSize: 8, fontFace: FONT_EN, color: C.subtext, align: "center"
    });
  });
  // 右侧:核心表结构
  s.addText("核心表:orders 订单表", {
    x: 6.9, y: 1.65, w: 6, h: 0.3,
    fontSize: 13, fontFace: FONT_CN, color: C.dark, bold: true
  });
  const fields = [
    ["id", "BIGINT", "PK · 主键", C.danger],
    ["number", "VARCHAR(50)", "订单号", ""],
    ["status", "INT", "1待付款 2待派送 3已派送 4已完成 5已取消", C.warning],
    ["user_id", "BIGINT", "FK → user.id", C.primary],
    ["address_book_id", "BIGINT", "FK → address_book.id", C.primary],
    ["amount", "DECIMAL(10,2)", "订单金额(元)", ""],
    ["user_name", "VARCHAR", "下单人姓名(冗余)", C.info],
    ["consignee", "VARCHAR", "收货人", ""],
    ["phone", "VARCHAR", "收货电话", ""],
    ["address", "VARCHAR", "收货地址", ""],
    ["pay_method", "INT", "1微信 2支付宝", ""],
    ["order_time / checkout_time", "DATETIME", "下单/结账时间", ""],
  ];
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 6.9, y: 2.0, w: 6.1, h: 0.3,
    fill: { color: C.dark }, line: { color: C.dark, width: 0 }
  });
  ["字段", "类型", "说明"].forEach((h, i) => {
    s.addText(h, {
      x: 6.9 + [0, 1.3, 2.7][i], y: 2.0, w: [1.3, 1.4, 3.4][i], h: 0.3,
      fontSize: 10, fontFace: FONT_CN, color: C.white, bold: true, align: "center", valign: "middle"
    });
  });
  fields.forEach((f, i) => {
    const y = 2.3 + i * 0.32;
    if (i % 2 === 0) {
      s.addShape(pptx.shapes.RECTANGLE, {
        x: 6.9, y, w: 6.1, h: 0.32,
        fill: { color: C.rowAlt }, line: { color: C.rowAlt, width: 0 }
      });
    }
    s.addText(f[0], {
      x: 6.95, y, w: 1.25, h: 0.32,
      fontSize: 9, fontFace: FONT_EN, color: f[3] || C.primary, bold: true, valign: "middle"
    });
    s.addText(f[1], {
      x: 8.2, y, w: 1.4, h: 0.32,
      fontSize: 9, fontFace: FONT_EN, color: C.subtext, valign: "middle"
    });
    s.addText(f[2], {
      x: 9.6, y, w: 3.4, h: 0.32,
      fontSize: 9, fontFace: FONT_CN, color: C.text, valign: "middle"
    });
  });
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.5, y: 6.4, w: 12.5, h: 0.65, rectRadius: 0.05,
    fill: { color: C.primaryLight }, line: { color: C.primary, width: 0.5 }
  });
  s.addText("💡 设计要点:MyBatis-Plus 字段自动填充(create_time/update_time/create_user/update_user)  ·  @TableLogic 逻辑删除  ·  雪花算法 ID  ·  关键字段冗余减少 JOIN", {
    x: 0.7, y: 6.4, w: 12.1, h: 0.65,
    fontSize: 11, fontFace: FONT_CN, color: C.primaryDark, valign: "middle"
  });
}

// ========== Slide 7-13: 管理端 7 个功能页(用真实截图) ==========
function addFeatureSlide(title, subtitle, screenshot, sectionLabel, desc, bullets, extraNote) {
  slideNo++;
  const s = pptx.addSlide();
  s.background = { color: C.white };
  addPageHeader(s, sectionLabel);
  addSlideTitle(s, title, subtitle);
  // 左侧:说明
  s.addText("模块说明", {
    x: 0.5, y: 1.7, w: 5, h: 0.3,
    fontSize: 14, fontFace: FONT_CN, color: C.dark, bold: true
  });
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 0.5, y: 2.05, w: 0.4, h: 0.03,
    fill: { color: C.accent }, line: { color: C.accent, width: 0 }
  });
  s.addText(desc, {
    x: 0.5, y: 2.2, w: 5.0, h: 1.0,
    fontSize: 11, fontFace: FONT_CN, color: C.text, lineSpacingMultiple: 1.4
  });
  if (bullets && bullets.length) {
    s.addText("核心功能", {
      x: 0.5, y: 3.4, w: 5, h: 0.3,
      fontSize: 12, fontFace: FONT_CN, color: C.dark, bold: true
    });
    bullets.forEach((b, i) => {
      s.addShape(pptx.shapes.OVAL, {
        x: 0.5, y: 3.8 + i * 0.35, w: 0.1, h: 0.1,
        fill: { color: C.primary }, line: { color: C.primary, width: 0 }
      });
      s.addText(b, {
        x: 0.7, y: 3.72 + i * 0.35, w: 4.8, h: 0.3,
        fontSize: 10, fontFace: FONT_CN, color: C.text, valign: "middle"
      });
    });
  }
  if (extraNote) {
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 0.5, y: 6.0, w: 5.0, h: 1.0, rectRadius: 0.05,
      fill: { color: C.primaryLight }, line: { color: C.primary, width: 0.5 }
    });
    s.addText("💡 " + extraNote, {
      x: 0.7, y: 6.0, w: 4.6, h: 1.0,
      fontSize: 10, fontFace: FONT_CN, color: C.primaryDark, valign: "middle", lineSpacingMultiple: 1.3
    });
  }
  // 右侧:实机截图
  s.addText("实机运行效果", {
    x: 6.0, y: 1.7, w: 7, h: 0.3,
    fontSize: 14, fontFace: FONT_CN, color: C.dark, bold: true
  });
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 6.0, y: 2.05, w: 0.4, h: 0.03,
    fill: { color: C.accent }, line: { color: C.accent, width: 0 }
  });
  // 截图卡片
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 6.0, y: 2.2, w: 7.0, h: 4.8, rectRadius: 0.05,
    fill: { color: C.white }, line: { color: C.border, width: 1 },
    shadow: { type: "outer", blur: 10, offset: 2, color: "00000020", angle: 90, opacity: 0.15 }
  });
  try {
    s.addImage({
      path: SCREENSHOT_DIR + screenshot,
      x: 6.1, y: 2.3, w: 6.8, h: 4.6,
      sizing: { type: "contain", w: 6.8, h: 4.6 }
    });
  } catch (e) {
    s.addText("[ 截图:" + screenshot + " ]", {
      x: 6.0, y: 4.5, w: 7.0, h: 0.4,
      fontSize: 12, color: C.danger, align: "center", valign: "middle"
    });
  }
}

// Slide 7: 后台-登录
addFeatureSlide(
  "外卖管理端 · 员工登录",
  "Admin Panel - Login",
  "登录.png",
  "05 · 外卖管理端 - 登录",
  "员工通过用户名 + 密码登录管理后台,登录成功后服务端写入 session,前端持久化 employeeId 到 localStorage,基于 LoginCheckFilter 实现统一登录拦截。",
  [
    "登录失败提示用户名或密码错误",
    "MD5 加密存储密码,安全可靠",
    "支持账号启停、退出登录",
    "登录后默认进入工作台"
  ],
  "POST /employee/login  ·  入参 { username, password }"
);

// Slide 8: 经营分析
addFeatureSlide(
  "外卖管理端 · 经营分析",
  "Admin Panel - Business Analytics",
  "经营分析.png",
  "05 · 外卖管理端 - 经营分析",
  "经营分析模块通过 ECharts 可视化展示今日订单数、营收、用户数、菜品销量等核心经营指标,帮助商家实时掌握经营状况。",
  [
    "统计今日订单数与营收总额",
    "展示用户增长趋势与菜品销量 TOP",
    "可视化图表支持时间段筛选",
    "关键数据卡片化呈现,一眼掌握全局"
  ],
  "GET /dashboard/businessData  ·  聚合统计接口"
);

// Slide 9: 员工管理
addFeatureSlide(
  "外卖管理端 · 员工管理",
  "Admin Panel - Employee Management",
  "员工管理.png",
  "05 · 外卖管理端 - 员工管理",
  "员工管理模块实现员工信息的增删改查、账号启停、密码重置等核心功能,基于 MyBatis-Plus 分页插件实现高性能分页查询。",
  [
    "分页查询 + 按姓名模糊搜索",
    "新增 / 修改 / 启用禁用员工",
    "MD5 加密存储密码",
    "支持状态切换(启用/禁用)"
  ],
  "GET /employee/page  ·  POST/PUT/DELETE /employee"
);

// Slide 10: 分类管理
addFeatureSlide(
  "外卖管理端 · 分类管理",
  "Admin Panel - Category Management",
  "分类管理.png",
  "05 · 外卖管理端 - 分类管理",
  "分类管理模块管理菜品分类与套餐分类,通过 type 字段区分(1=菜品分类,2=套餐分类),支持新增、修改、删除、列表分页查询。",
  [
    "分类按 type 区分菜品/套餐",
    "支持新增、修改、删除分类",
    "按名称、类型筛选分类列表",
    "删除前校验是否被菜品/套餐引用"
  ],
  "GET /category/page?type=1  ·  type=1菜品 type=2套餐"
);

// Slide 11: 菜品管理
addFeatureSlide(
  "外卖管理端 · 菜品管理",
  "Admin Panel - Dish Management",
  "菜品管理.png",
  "05 · 外卖管理端 - 菜品管理",
  "菜品管理模块是核心模块之一,支持菜品图片上传、分类关联、口味配置、起售/停售批量操作,关联 dish_flavor 表实现多口味选择。",
  [
    "支持图片上传与回显",
    "关联菜品分类与多种口味",
    "起售/停售批量操作",
    "按名称、分类筛选菜品"
  ],
  "POST /dish  ·  POST /common/upload(图片上传)"
);

// Slide 12: 套餐管理
addFeatureSlide(
  "外卖管理端 · 套餐管理",
  "Admin Panel - Setmeal Management",
  "套餐管理.png",
  "05 · 外卖管理端 - 套餐管理",
  "套餐管理模块维护套餐及其包含的菜品组合,通过 setmeal_dish 关联表维护多对多关系,支持起售/停售及图片上传。",
  [
    "维护套餐基本信息与图片",
    "关联多个菜品组成套餐",
    "起售/停售控制套餐可购买状态",
    "按分类与名称筛选套餐列表"
  ],
  "POST /setmeal  ·  GET /setmeal/dish/{id}(套餐含菜品)"
);

// Slide 13: 订单明细
addFeatureSlide(
  "外卖管理端 · 订单明细",
  "Admin Panel - Order Details",
  "订单明细.png",
  "05 · 外卖管理端 - 订单明细",
  "订单明细模块管理所有用户订单,支持按时间范围、订单号、状态筛选,展示订单详情、收货信息、支付方式,支持状态流转。",
  [
    "按时间范围、订单号、状态筛选",
    "展示完整订单详情与收货信息",
    "支持订单派送、状态流转",
    "订单状态:待付款→待派送→已派送→已完成"
  ],
  "GET /order/page  ·  订单状态机驱动业务流程"
);

// ========== Slide 14-16: 移动端 3 个功能页(用真实截图) ==========
function addMobileSlide(title, subtitle, screenshots, sectionLabel, desc, bullets, extraNote) {
  slideNo++;
  const s = pptx.addSlide();
  s.background = { color: C.white };
  addPageHeader(s, sectionLabel);
  addSlideTitle(s, title, subtitle);
  // 左侧说明
  s.addText("模块说明", {
    x: 0.5, y: 1.7, w: 5.5, h: 0.3,
    fontSize: 14, fontFace: FONT_CN, color: C.dark, bold: true
  });
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 0.5, y: 2.05, w: 0.4, h: 0.03,
    fill: { color: C.accent }, line: { color: C.accent, width: 0 }
  });
  s.addText(desc, {
    x: 0.5, y: 2.2, w: 5.5, h: 1.1,
    fontSize: 11, fontFace: FONT_CN, color: C.text, lineSpacingMultiple: 1.4
  });
  if (bullets && bullets.length) {
    s.addText("核心功能", {
      x: 0.5, y: 3.4, w: 5.5, h: 0.3,
      fontSize: 12, fontFace: FONT_CN, color: C.dark, bold: true
    });
    bullets.forEach((b, i) => {
      s.addShape(pptx.shapes.OVAL, {
        x: 0.5, y: 3.8 + i * 0.35, w: 0.1, h: 0.1,
        fill: { color: C.accent }, line: { color: C.accent, width: 0 }
      });
      s.addText(b, {
        x: 0.7, y: 3.72 + i * 0.35, w: 5.3, h: 0.3,
        fontSize: 10, fontFace: FONT_CN, color: C.text, valign: "middle"
      });
    });
  }
  if (extraNote) {
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 0.5, y: 6.0, w: 5.5, h: 1.0, rectRadius: 0.05,
      fill: { color: "FFF8E1" }, line: { color: C.accentDark, width: 0.5 }
    });
    s.addText("💡 " + extraNote, {
      x: 0.7, y: 6.0, w: 5.1, h: 1.0,
      fontSize: 10, fontFace: FONT_CN, color: "8D6E63", valign: "middle", lineSpacingMultiple: 1.3
    });
  }
  // 右侧:实机截图(最多 2 张)
  s.addText("实机运行效果", {
    x: 6.3, y: 1.7, w: 7, h: 0.3,
    fontSize: 14, fontFace: FONT_CN, color: C.dark, bold: true
  });
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 6.3, y: 2.05, w: 0.4, h: 0.03,
    fill: { color: C.accent }, line: { color: C.accent, width: 0 }
  });
  const phoneW = 3.0, phoneH = 5.0;
  screenshots.forEach((shot, i) => {
    const px = 6.5 + i * 3.4;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: px, y: 2.2, w: phoneW, h: phoneH + 0.4, rectRadius: 0.05,
      fill: { color: C.white }, line: { color: C.border, width: 1 },
      shadow: { type: "outer", blur: 10, offset: 2, color: "00000020", angle: 90, opacity: 0.15 }
    });
    try {
      s.addImage({
        path: SCREENSHOT_DIR + shot,
        x: px + 0.1, y: 2.3, w: phoneW - 0.2, h: phoneH,
        sizing: { type: "contain", w: phoneW - 0.2, h: phoneH }
      });
    } catch (e) {
      s.addText("[ " + shot + " ]", {
        x: px, y: 4.5, w: phoneW, h: 0.4,
        fontSize: 10, color: C.danger, align: "center"
      });
    }
  });
}

// Slide 14: 移动端登录
addMobileSlide(
  "顾客点餐端 · 用户登录",
  "Customer App - Login",
  ["手机端外卖平台登录页面.png"],
  "06 · 顾客点餐端 - 登录",
  "用户输入手机号 + 验证码完成身份验证,首次登录自动完成注册。登录信息写入 localStorage 持久化,通过 Vuex 维护 userInfo 状态。",
  [
    "手机号 + 验证码快捷登录",
    "首次登录自动注册用户",
    "localStorage 持久化登录态",
    "LoginCheckFilter 校验 session"
  ],
  "POST /user/login  ·  验证码固定 1111(教学版)"
);

// Slide 15: 移动端购物
addMobileSlide(
  "顾客点餐端 · 菜品浏览与加购",
  "Customer App - Browse & Add to Cart",
  ["手机端外卖平台购物页面.png"],
  "06 · 顾客点餐端 - 购物",
  "首页展示菜品分类导航与菜品列表,支持左右联动浏览,点击加号按钮将菜品加入购物车,自动弹出口味选择弹窗。",
  [
    "左侧分类导航,右侧菜品列表",
    "加号按钮快速加入购物车",
    "支持菜品口味选择(微辣/中辣/大份)",
    "底部 Tab 切换:首页/订单/我的"
  ],
  "GET /category/list  ·  GET /dish/list?categoryId=..."
);

// Slide 16: 移动端支付
addMobileSlide(
  "顾客点餐端 · 在线支付",
  "Customer App - Online Payment",
  ["手机端外卖平台支付页面.png", "手机端外卖平台付款页面.png"],
  "06 · 顾客点餐端 - 支付",
  "集成支付宝沙箱支付,用户提交订单后跳转支付页,展示订单金额、支付方式与二维码。同步跳转 / 异步通知双通道确认支付结果。",
  [
    "支持支付宝扫码支付与 App 跳转",
    "二维码 + 倒计时显示",
    "同步跳转 + 异步通知双确认",
    "未支付订单 15 分钟自动取消"
  ],
  "POST /order/submit  ·  POST /alipay/qrcode"
);

// Slide 17: 移动端个人信息
addMobileSlide(
  "顾客点餐端 · 个人中心",
  "Customer App - Profile",
  ["手机端外卖平台个人信息页面.png"],
  "06 · 顾客点餐端 - 个人中心",
  "个人中心展示用户基本信息、订单状态快捷入口、地址簿、客服等常用功能入口,所有数据通过 Vuex 统一管理。",
  [
    "用户头像、昵称、手机号",
    "订单状态快捷入口(待付款/待派送等)",
    "地址簿、客服、关于我们",
    "退出登录清除 localStorage"
  ],
  "GET /user  ·  Vuex + localStorage 维护登录态"
);

// Slide 18: 移动端历史订单
addMobileSlide(
  "顾客点餐端 · 历史订单",
  "Customer App - Order History",
  ["手机端外卖平台历史订单页面.png"],
  "06 · 顾客点餐端 - 历史订单",
  "历史订单页按时间倒序展示用户所有订单,支持状态筛选(全部/进行中/已完成/已取消),点击订单查看详情与再来一单。",
  [
    "按时间倒序展示历史订单",
    "支持状态分类筛选",
    "订单状态可视化标签",
    "点击进入订单详情"
  ],
  "GET /order/userPage  ·  状态机:1待付 2待派 3派送 4完成 5取消"
);

// Slide 19: 移动端地址管理
addMobileSlide(
  "顾客点餐端 · 地址管理",
  "Customer App - Address Book",
  ["手机端外卖平台地址管理页面.png"],
  "06 · 顾客点餐端 - 地址管理",
  "地址簿管理用户的收货地址,支持新增、编辑、删除、设置默认地址。编辑地址时集成高德地图,实现拖动地图选点 + 中心准星效果。",
  [
    "新增 / 编辑 / 删除收货地址",
    "设置默认地址(下单自动选中)",
    "集成高德地图拖动选点",
    "中心准星式地址拾取"
  ],
  "GET /addressBook/list  ·  集成 AMap JS API"
);

// ========== Slide 20: 核心技术亮点 ==========
slideNo++;
{
  const s = pptx.addSlide();
  s.background = { color: C.white };
  addPageHeader(s, "08 · 核心技术亮点");
  addSlideTitle(s, "核心技术亮点", "Key Technical Highlights");
  const highlights = [
    {
      icon: "🔐",
      title: "统一登录鉴权",
      desc: "基于 Spring Filter + Session 实现登录拦截,前后端均通过 LoginCheckFilter 校验,白名单放行静态资源。"
    },
    {
      icon: "🔄",
      title: "事务一致性",
      desc: "@Transactional 注解控制订单创建事务:创建订单 + 订单详情 + 清空购物车 同步成功或回滚,保证数据一致性。"
    },
    {
      icon: "📦",
      title: "MyBatis-Plus 高效 CRUD",
      desc: "LambdaQueryWrapper + 分页插件,代码量减少 60%;字段自动填充、逻辑删除开箱即用。"
    },
    {
      icon: "🗺️",
      title: "高德地图集成",
      desc: "集成 AMap JS API,实现中心准星式地址选点,支持拖动地图实时获取经纬度与详细地址。"
    },
    {
      icon: "💳",
      title: "支付宝沙箱支付",
      desc: "对接支付宝 openapi-sandbox 网关,同步 return_url + 异步 notify_url 双通道确认支付状态,安全性高。"
    },
    {
      icon: "📁",
      title: "文件上传与下载",
      desc: "CommonUpload 处理图片上传,CommonDownload 按文件魔数动态返回 Content-Type,兼容 PNG/JPG/GIF。"
    },
    {
      icon: "🛡️",
      title: "全局异常处理",
      desc: "基于 @ControllerAdvice + @ExceptionHandler 统一捕获异常,返回标准 R<T> 格式,前端易于处理。"
    },
    {
      icon: "📊",
      title: "DTO 数据传输优化",
      desc: "自定义 DTO 携带显示字段(categoryName/userName),IN 批量回填历史数据,N+1 问题彻底解决。"
    },
  ];
  highlights.forEach((h, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.5 + col * 6.3, y = 1.7 + row * 1.3;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y, w: 6.1, h: 1.2, rectRadius: 0.05,
      fill: { color: C.bg2 }, line: { color: C.border, width: 0.5 }
    });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y, w: 0.08, h: 1.2, rectRadius: 0.04,
      fill: { color: C.primary }, line: { color: C.primary, width: 0 }
    });
    s.addText(h.icon, {
      x: x + 0.2, y: y + 0.15, w: 0.5, h: 0.5,
      fontSize: 22, valign: "middle"
    });
    s.addText(h.title, {
      x: x + 0.8, y: y + 0.12, w: 5.0, h: 0.35,
      fontSize: 14, fontFace: FONT_CN, color: C.dark, bold: true
    });
    s.addText(h.desc, {
      x: x + 0.8, y: y + 0.45, w: 5.0, h: 0.7,
      fontSize: 10, fontFace: FONT_CN, color: C.subtext, lineSpacingMultiple: 1.3
    });
  });
}

// ========== Slide 18: 难点与解决方案 ==========
slideNo++;
{
  const s = pptx.addSlide();
  s.background = { color: C.white };
  addPageHeader(s, "08 · 难点与解决方案");
  addSlideTitle(s, "难点与解决方案", "Challenges & Solutions");
  const challenges = [
    {
      q: "图片 MIME 类型不匹配导致移动端无法显示?",
      a: "PNG 内容以 .jpg 扩展名保存时,移动浏览器按严格 MIME 校验失败。CommonDownloadController 通过读取文件头魔数(89 50 4E 47 / FF D8 FF / 47 49 46 38)动态返回正确 Content-Type。"
    },
    {
      q: "历史订单 userName 字段为 NULL?",
      a: "早期订单逻辑未写入 userName。OrderController 注入 UserService,对 userName 为空的订单批量 IN 查询 user 表回填,优先用 user.name,缺失则用 user.phone 兜底。"
    },
    {
      q: "SetmealDish 缺少菜品图片字段?",
      a: "前端套餐详情需要展示每个菜品图片,SetmealDish 实体增加 @TableField(exist=false) 的 image 字段,Controller 批量 listByIds 查询 Dish 填充图片。"
    },
    {
      q: "CSS 装饰层拦截点击事件?",
      a: "主页 .divLayer 半透明装饰层盖在菜品分类上,缺少 pointer-events:none 拦截了 click 事件。CSS 中增加 pointer-events: none 后,事件正常穿透到下层元素。"
    },
    {
      q: "bfcache 导致页面数据不刷新?",
      a: "history.go(-1) 浏览器从 bfcache 恢复页面不会重新执行 created()。在 mounted 中监听 pageshow 事件,event.persisted=true 时主动重新拉取数据。"
    },
    {
      q: "Element UI 中文 prop 排序失败?",
      a: "prop=\"订单状态\" 会导致 Element UI 排序异常。统一改用英文字段名 prop=\"status\",模板渲染列用 :sort-by 指定底层字段。"
    },
  ];
  challenges.forEach((c, i) => {
    const y = 1.7 + i * 0.9;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 0.5, y, w: 12.5, h: 0.8, rectRadius: 0.05,
      fill: { color: C.white }, line: { color: C.border, width: 0.5 }
    });
    s.addShape(pptx.shapes.OVAL, {
      x: 0.7, y: y + 0.25, w: 0.3, h: 0.3,
      fill: { color: C.warning }, line: { color: C.warning, width: 0 }
    });
    s.addText("Q", {
      x: 0.7, y: y + 0.25, w: 0.3, h: 0.3,
      fontSize: 12, fontFace: FONT_EN, color: C.white, bold: true, align: "center", valign: "middle"
    });
    s.addText(c.q, {
      x: 1.1, y: y + 0.05, w: 11.7, h: 0.3,
      fontSize: 12, fontFace: FONT_CN, color: C.dark, bold: true, valign: "middle"
    });
    s.addShape(pptx.shapes.OVAL, {
      x: 0.7, y: y + 0.5, w: 0.3, h: 0.3,
      fill: { color: C.success }, line: { color: C.success, width: 0 }
    });
    s.addText("A", {
      x: 0.7, y: y + 0.5, w: 0.3, h: 0.3,
      fontSize: 12, fontFace: FONT_EN, color: C.white, bold: true, align: "center", valign: "middle"
    });
    s.addText(c.a, {
      x: 1.1, y: y + 0.4, w: 11.7, h: 0.4,
      fontSize: 10, fontFace: FONT_CN, color: C.subtext, lineSpacingMultiple: 1.3
    });
  });
}

// ========== Slide 19: 项目总结与展望 ==========
slideNo++;
{
  const s = pptx.addSlide();
  s.background = { color: C.white };
  addPageHeader(s, "09 · 项目总结与展望");
  addSlideTitle(s, "项目总结与展望", "Summary & Outlook");
  // 左:收获
  s.addText("项目收获", {
    x: 0.5, y: 1.7, w: 6, h: 0.3,
    fontSize: 16, fontFace: FONT_CN, color: C.dark, bold: true
  });
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 0.5, y: 2.05, w: 0.4, h: 0.03,
    fill: { color: C.primary }, line: { color: C.primary, width: 0 }
  });
  const gains = [
    "掌握 Spring Boot + MyBatis-Plus 整合开发",
    "熟悉前后端分离架构与 RESTful API 设计",
    "理解移动端 H5 工程化与移动端适配",
    "掌握支付宝在线支付集成方案",
    "熟悉 Element UI / Vant UI 组件库",
    "理解事务、一致性、异常处理等工程实践"
  ];
  gains.forEach((g, i) => {
    s.addShape(pptx.shapes.OVAL, {
      x: 0.5, y: 2.35 + i * 0.45, w: 0.2, h: 0.2,
      fill: { color: C.primary }, line: { color: C.primary, width: 0 }
    });
    s.addText("✓", {
      x: 0.5, y: 2.35 + i * 0.45, w: 0.2, h: 0.2,
      fontSize: 10, fontFace: FONT_EN, color: C.white, bold: true, align: "center", valign: "middle"
    });
    s.addText(g, {
      x: 0.85, y: 2.3 + i * 0.45, w: 5.7, h: 0.35,
      fontSize: 12, fontFace: FONT_CN, color: C.text, valign: "middle"
    });
  });
  // 右:展望
  s.addText("未来展望", {
    x: 6.9, y: 1.7, w: 6, h: 0.3,
    fontSize: 16, fontFace: FONT_CN, color: C.dark, bold: true
  });
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 6.9, y: 2.05, w: 0.4, h: 0.03,
    fill: { color: C.accent }, line: { color: C.accent, width: 0 }
  });
  const futures = [
    { t: "Redis 缓存", d: "引入 Redis 缓存热门菜品、分类,降低数据库压力" },
    { t: "Spring Security", d: "替换 Filter,实现更细粒度的权限控制(RBAC 模型)" },
    { t: "微服务拆分", d: "订单、用户、商品拆分为独立服务,Spring Cloud 治理" },
    { t: "Docker 部署", d: "容器化部署 + Nginx 负载均衡 + CI/CD 自动化" },
    { t: "UniApp 小程序", d: "现有移动端 H5 迁移到 UniApp,覆盖 App / 小程序" },
    { t: "WebSocket 推送", d: "实时订单状态推送、客服消息,提升用户体验" }
  ];
  futures.forEach((f, i) => {
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 6.9, y: 2.3 + i * 0.78, w: 6.1, h: 0.7, rectRadius: 0.05,
      fill: { color: C.bg2 }, line: { color: C.border, width: 0.5 }
    });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 6.9, y: 2.3 + i * 0.78, w: 0.06, h: 0.7,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 }
    });
    s.addText(f.t, {
      x: 7.1, y: 2.35 + i * 0.78, w: 5.8, h: 0.3,
      fontSize: 12, fontFace: FONT_CN, color: C.dark, bold: true
    });
    s.addText(f.d, {
      x: 7.1, y: 2.62 + i * 0.78, w: 5.8, h: 0.35,
      fontSize: 9, fontFace: FONT_CN, color: C.subtext
    });
  });
}

// ========== Slide 20: 致谢 ==========
slideNo++;
{
  const s = pptx.addSlide();
  s.background = { color: C.dark };
  // 装饰
  s.addShape(pptx.shapes.OVAL, {
    x: -1, y: 5, w: 4, h: 4,
    fill: { color: C.primary, transparency: 70 }, line: { color: C.primary, width: 0 }
  });
  s.addShape(pptx.shapes.OVAL, {
    x: 10, y: -1, w: 4, h: 4,
    fill: { color: C.accent, transparency: 75 }, line: { color: C.accent, width: 0 }
  });
  s.addText("THANK YOU", {
    x: 0.8, y: 2.0, w: 12, h: 1.2,
    fontSize: 72, fontFace: FONT_EN, color: C.white, bold: true, charSpacing: 8, align: "center"
  });
  s.addText("感 谢 聆 听", {
    x: 0.8, y: 3.3, w: 12, h: 0.7,
    fontSize: 32, fontFace: FONT_CN, color: C.accent, bold: true, align: "center", charSpacing: 8
  });
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 6.4, y: 4.2, w: 0.6, h: 0.04,
    fill: { color: C.accent }, line: { color: C.accent, width: 0 }
  });
  s.addText("Q & A", {
    x: 0.8, y: 4.4, w: 12, h: 0.5,
    fontSize: 18, fontFace: FONT_EN, color: "B0BEC5", italic: true, align: "center", charSpacing: 6
  });
  s.addText("欢迎各位老师批评指正", {
    x: 0.8, y: 5.0, w: 12, h: 0.4,
    fontSize: 14, fontFace: FONT_CN, color: "ECEFF1", align: "center"
  });
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 0, y: 6.9, w: 13.33, h: 0.6,
    fill: { color: "000000", transparency: 50 }, line: { color: "000000", width: 0 }
  });
  s.addText("瑞吉外卖管理系统  ·  期末课程设计报告  ·  2026", {
    x: 0.8, y: 6.9, w: 12, h: 0.6,
    fontSize: 12, fontFace: FONT_CN, color: C.white, valign: "middle", align: "center"
  });
}

// 保存
pptx.writeFile({ fileName: "d:/桌面/reggie/report-ppt/瑞吉外卖管理系统-期末报告.pptx" })
  .then(name => {
    console.log("✅ PPT 已生成:" + name);
  })
  .catch(err => {
    console.error("❌ 生成失败:" + err);
    process.exit(1);
  });
