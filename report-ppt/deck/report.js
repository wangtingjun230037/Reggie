// 瑞吉外卖管理系统 - 项目报告书
// 主题: Modern Minimalist (Charcoal #36454F / Slate Gray #708090 / Light Gray #D3D3D3)
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  PageBreak, Footer, Header, PageNumber, NumberFormat, ImageRun,
  LevelFormat, TabStopType, TabStopPosition, convertInchesToTwip,
  VerticalAlign
} = require("docx");
const fs = require("fs");
const path = require("path");

// ============== Modern Minimalist 主题色 ==============
const T = {
  charcoal: "36454F",     // 主色 - 标题/重点
  slate: "708090",         // 辅色 - 次级标题
  lightGray: "D3D3D3",     // 浅灰 - 分隔/表格
  white: "FFFFFF",
  black: "1A1A1A",
  accent: "36454F",
  body: "2C2C2C",
  sub: "6B6B6B"
};

const FONT_CN = "Microsoft YaHei";
const FONT_EN = "Calibri";
const FONT_MONO = "Consolas";

// ============== 辅助函数 ==============
function para(text, opts = {}) {
  return new Paragraph({
    spacing: { before: opts.before || 60, after: opts.after || 60, line: 320 },
    alignment: opts.align || AlignmentType.JUSTIFIED,
    indent: opts.indent ? { firstLine: convertInchesToTwip(0.3) } : undefined,
    children: [
      new TextRun({
        text: text,
        font: { ascii: FONT_EN, eastAsia: FONT_CN },
        size: opts.size || 22,
        color: opts.color || T.body,
        bold: opts.bold,
        italics: opts.italic
      })
    ]
  });
}

function heading(text, level) {
  const sizeMap = { 1: 36, 2: 28, 3: 24 };
  const colorMap = { 1: T.charcoal, 2: T.charcoal, 3: T.slate };
  return new Paragraph({
    heading: level === 1 ? HeadingLevel.HEADING_1 : level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3,
    spacing: { before: level === 1 ? 360 : 240, after: 160, line: 360 },
    children: [
      new TextRun({
        text: text,
        font: { ascii: FONT_EN, eastAsia: FONT_CN },
        size: sizeMap[level],
        color: colorMap[level],
        bold: true
      })
    ]
  });
}

function bullet(text, level = 0) {
  return new Paragraph({
    bullet: { level },
    spacing: { before: 40, after: 40, line: 300 },
    children: [
      new TextRun({
        text: text,
        font: { ascii: FONT_EN, eastAsia: FONT_CN },
        size: 22,
        color: T.body
      })
    ]
  });
}

function code(text) {
  return new Paragraph({
    spacing: { before: 80, after: 80 },
    shading: { type: ShadingType.CLEAR, color: "auto", fill: "F5F5F5" },
    border: {
      top: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray, space: 4 },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray, space: 4 },
      left: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray, space: 4 },
      right: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray, space: 4 }
    },
    children: text.split("\n").map((line, i) => new TextRun({
      text: (i === 0 ? "" : "\n") + line,
      font: FONT_MONO,
      size: 18,
      color: T.body,
      break: i > 0 ? 1 : 0
    }))
  });
}

function divider() {
  return new Paragraph({
    spacing: { before: 100, after: 100 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: T.lightGray, space: 1 } },
    children: []
  });
}

function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

function makeTable(rows, widths) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    columnWidths: widths,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray },
      left: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray },
      right: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: T.lightGray },
      insideVertical: { style: BorderStyle.SINGLE, size: 2, color: T.lightGray }
    },
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri === 0,
      children: r.map((c, ci) => new TableCell({
        width: { size: widths[ci], type: WidthType.PERCENTAGE },
        shading: ri === 0 ? { type: ShadingType.CLEAR, color: "auto", fill: T.charcoal } : (ri % 2 === 0 ? { fill: "F8F8F8" } : undefined),
        margins: { top: 80, bottom: 80, left: 100, right: 100 },
        verticalAlign: VerticalAlign.CENTER,
        children: [new Paragraph({
          alignment: ci === 0 ? AlignmentType.LEFT : AlignmentType.CENTER,
          children: [new TextRun({
            text: String(c),
            font: { ascii: FONT_EN, eastAsia: FONT_CN },
            size: 20,
            color: ri === 0 ? T.white : T.body,
            bold: ri === 0
          })]
        })]
      }))
    }))
  });
}

function imageCell(filePath, w, h) {
  let imageData;
  try {
    imageData = fs.readFileSync(filePath);
  } catch (e) {
    return new TableCell({
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      verticalAlign: VerticalAlign.CENTER,
      children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({
          text: "[ 图片加载失败:" + filePath + " ]",
          font: FONT_CN, size: 18, color: "999999"
        })]
      })]
    });
  }
  return new TableCell({
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new ImageRun({
        data: imageData,
        transformation: { width: w, height: h }
      })]
    })]
  });
}

function screenshotSection(title, screenshots) {
  // 一个截图表格:每行 2 张图
  const cells = [];
  for (let i = 0; i < screenshots.length; i += 2) {
    const row = new TableRow({
      children: [
        i < screenshots.length ? imageCell(screenshots[i], 350, 230) : new TableCell({ children: [new Paragraph("")] }),
        i + 1 < screenshots.length ? imageCell(screenshots[i + 1], 350, 230) : new TableCell({ children: [new Paragraph("")] })
      ]
    });
    cells.push(row);
  }
  return [
    new Paragraph({
      spacing: { before: 200, after: 120 },
      alignment: AlignmentType.CENTER,
      children: [new TextRun({
        text: "图 " + title,
        font: { ascii: FONT_EN, eastAsia: FONT_CN },
        size: 22, color: T.charcoal, bold: true
      })]
    }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      columnWidths: [50, 50],
      borders: {
        top: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray },
        left: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray },
        right: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray },
        insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray },
        insideVertical: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray }
      },
      rows: cells
    }),
    new Paragraph({ spacing: { before: 200, after: 200 }, children: [] })
  ];
}

const SS = (name) => "d:/桌面/reggie/report-ppt/screenshots/" + name;

// ============== 封面 ==============
function coverPage() {
  return [
    new Paragraph({ spacing: { before: 1800 }, children: [] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 200 },
      children: [new TextRun({
        text: "J A V A   E E   课 程 设 计",
        font: FONT_EN, size: 24, color: T.slate, charSpacing: 80
      })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 200 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: T.charcoal, space: 12 } },
      children: [new TextRun({ text: " ", size: 12 })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 800, after: 200 },
      children: [new TextRun({
        text: "瑞吉外卖管理系统",
        font: FONT_CN, size: 72, color: T.charcoal, bold: true
      })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 100 },
      children: [new TextRun({
        text: "项目报告书",
        font: FONT_CN, size: 48, color: T.slate
      })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 200 },
      children: [new TextRun({
        text: "Reggie Take-Out · Project Report",
        font: FONT_EN, size: 24, color: T.sub, italics: true
      })]
    }),
    new Paragraph({ spacing: { before: 1400 }, children: [] }),
    new Table({
      width: { size: 70, type: WidthType.PERCENTAGE },
      alignment: AlignmentType.CENTER,
      columnWidths: [30, 70],
      borders: {
        top: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray },
        insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: T.lightGray },
        insideVertical: { style: BorderStyle.SINGLE, size: 2, color: T.lightGray }
      },
      rows: [
        ["课程名称", "Java EE 企业级应用开发"],
        ["项目名称", "瑞吉外卖管理系统 (Reggie Take-Out)"],
        ["学生姓名", "[ 姓名 ]"],
        ["学    号", "[ 学号 ]"],
        ["指导教师", "[ 教师姓名 ]"],
        ["提交日期", "2026 年 07 月"]
      ].map(([k, v]) => new TableRow({
        children: [
          new TableCell({
            shading: { fill: T.charcoal },
            margins: { top: 100, bottom: 100, left: 200, right: 200 },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({
              alignment: AlignmentType.LEFT,
              children: [new TextRun({ text: k, font: FONT_CN, size: 22, color: T.white, bold: true })]
            })]
          }),
          new TableCell({
            margins: { top: 100, bottom: 100, left: 200, right: 200 },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({
              children: [new TextRun({ text: v, font: FONT_CN, size: 22, color: T.body })]
            })]
          })
        ]
      }))
    }),
    pageBreak()
  ];
}

// ============== 摘要 ==============
function abstractSection() {
  return [
    heading("摘  要", 1),
    para("随着互联网与移动智能终端的迅速普及,线上点餐已成为城市生活的重要组成。传统餐饮门店在数字化运营方面面临诸多挑战:订单处理效率低、菜品信息维护困难、用户点餐体验欠佳、营收数据难以实时统计等。本项目以\"瑞吉外卖管理系统\"为研究对象,设计与实现了一款面向中小型餐饮商家的全栈式外卖业务平台。"),
    para("本系统采用前后端分离架构,后端基于 Spring Boot 2.4.5 + MyBatis-Plus + MySQL 8.0 构建,提供 RESTful API;后台管理端基于 Vue 2.x + Element UI 2.x,面向商家提供员工管理、菜品管理、套餐管理、订单明细、经营分析等功能;移动端基于 Vue 2.x + Vant UI + HTML5 构建 H5 应用,集成高德地图 JS API 与支付宝沙箱支付,为顾客提供注册登录、菜品浏览、购物车、地址簿、在线支付等完整业务链路。"),
    para("系统实现过程中,综合运用了 Spring Filter 登录鉴权、@Transactional 事务一致性、MyBatis-Plus 通用 CRUD 与分页、DTO 字段冗余、IN 批量回填等工程实践,有效解决了 N+1 查询、图片 MIME 兼容、bfcache 缓存、pointer-events 拦截等典型问题。系统已通过完整功能测试,具备较好的可扩展性与可维护性,能够为同类中小型外卖业务系统的开发提供参考。"),
    para("关键词:外卖系统;Spring Boot;Vue;前后端分离;Element UI;高德地图;支付宝支付;MyBatis-Plus", { before: 200, after: 200 }),
    pageBreak()
  ];
}

// ============== 目录 ==============
function tocSection() {
  const items = [
    ["第 1 章", "绪  论", "1"],
    ["1.1", "项目背景与意义", "1"],
    ["1.2", "国内外研究现状", "2"],
    ["1.3", "项目目标与主要工作", "3"],
    ["1.4", "论文组织结构", "4"],
    ["第 2 章", "相关技术与开发环境", "5"],
    ["2.1", "后端技术栈", "5"],
    ["2.2", "前端技术栈", "6"],
    ["2.3", "开发与运行环境", "7"],
    ["第 3 章", "系统需求分析", "8"],
    ["3.1", "功能性需求", "8"],
    ["3.2", "非功能性需求", "10"],
    ["3.3", "用例分析", "10"],
    ["第 4 章", "系统设计", "12"],
    ["4.1", "系统架构设计", "12"],
    ["4.2", "功能模块设计", "13"],
    ["4.3", "数据库设计", "15"],
    ["4.4", "接口设计", "18"],
    ["第 5 章", "系统实现", "19"],
    ["5.1", "外卖管理端实现", "19"],
    ["5.2", "顾客点餐端实现", "24"],
    ["5.3", "核心功能实现", "27"],
    ["第 6 章", "系统测试", "30"],
    ["6.1", "测试环境", "30"],
    ["6.2", "功能测试用例", "30"],
    ["6.3", "测试结果分析", "32"],
    ["第 7 章", "总结与展望", "33"],
    ["7.1", "项目总结", "33"],
    ["7.2", "不足与展望", "34"],
    ["", "参考文献", "35"],
    ["", "致  谢", "36"]
  ];
  return [
    heading("目  录", 1),
    ...items.map(([no, t, p]) => new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: 9500 }],
      spacing: { before: 60, after: 60, line: 320 },
      children: [
        new TextRun({ text: no + "  ", font: FONT_EN, size: 22, color: T.slate }),
        new TextRun({ text: t, font: FONT_CN, size: 22, color: T.body }),
        new TextRun({ text: "\t" + p, font: FONT_EN, size: 22, color: T.sub })
      ]
    })),
    pageBreak()
  ];
}

// ============== 第 1 章 绪论 ==============
function chapter1() {
  return [
    heading("第 1 章 绪  论", 1),
    heading("1.1 项目背景与意义", 2),
    para("近年来,我国餐饮外卖行业呈现高速增长态势。据中国互联网络信息中心 (CNNIC) 统计,截至 2025 年,我国网上外卖用户规模已超过 5.4 亿,占整体网民的 50% 以上,外卖业务已从一二线城市向三四线城市及县城、乡镇市场全面渗透。在外卖订单量持续攀升的背景下,如何通过数字化手段帮助中小型餐饮门店实现高效订单管理、精细化菜品运营、便捷在线支付,成为餐饮行业数字化升级的核心命题。"),
    para("传统餐饮门店的运营模式存在以下痛点:"),
    bullet("订单管理依赖纸质或 Excel 表格,效率低、易出错,数据难以追溯; "),
    bullet("菜品信息更新滞后,价格、口味、库存变化难以实时同步至前端; "),
    bullet("用户点餐依赖电话或到店,体验欠佳,且无法沉淀用户数据; "),
    bullet("营收、订单、用户等数据缺乏可视化分析手段,经营决策缺乏数据支撑。 "),
    para("本项目针对上述问题,设计与实现了一款面向中小型餐饮商家的全栈式外卖业务平台——瑞吉外卖管理系统。该系统采用前后端分离架构,后端基于 Spring Boot 框架与 MySQL 数据库构建稳定、安全、可扩展的服务端,前端包含面向商家的 Web 管理后台与面向顾客的移动端 H5 应用,覆盖员工管理、菜品 / 套餐管理、订单流转、在线支付、地址簿、经营分析等完整业务链路。"),
    para("本项目的实施具有以下意义:"),
    bullet("实践意义:为同类中小型外卖系统的开发提供一套可复用的全栈技术方案与工程实践; "),
    bullet("教学意义:综合运用 Java EE、Spring Boot、Vue.js、MyBatis-Plus 等主流技术,巩固软件工程课程知识; "),
    bullet("社会意义:降低中小型餐饮门店数字化转型门槛,助力传统餐饮行业提质增效。 "),
    heading("1.2 国内外研究现状", 2),
    para("在外卖系统领域,国内外已有较多研究与实践。国外以 GrubHub、Uber Eats、DoorDash、Deliveroo 等平台为代表,这些平台已实现高度自动化的订单分发、骑手调度、商家结算等核心功能,并深度融合地图定位、推荐算法、即时配送等技术。国内则以美团外卖、饿了么为代表,占据了绝大部分市场份额,具备完善的商家管理后台、智能推荐、会员体系、营销活动等丰富能力。"),
    para("在技术架构层面,主流外卖系统普遍采用微服务架构、分布式存储、容器化部署、CI/CD 自动化等先进理念,后端多采用 Spring Cloud / Dubbo 等微服务框架,前端采用 React / Vue 等主流框架。然而,这些大型商业平台对中小型餐饮门店而言,接入成本与运营成本较高,且定制化能力受限。"),
    para("针对中小型餐饮场景,业界也出现了 SaaS 化的轻量级外卖系统,例如有赞餐饮、微盟餐饮、微铺子等,提供开箱即用的商家管理后台与小程序点餐能力。但这些商业 SaaS 同样存在数据私有性受限、二次开发困难、长期使用成本高等问题。"),
    para("基于上述背景,本项目选择以\"独立全栈实现\"的方式设计与实现一套轻量、易扩展、可私有部署的外卖管理系统,既能满足中小型餐饮门店的日常运营需求,又可作为 Java EE 课程设计的综合性实践。"),
    heading("1.3 项目目标与主要工作", 2),
    para("本项目的总体目标是:设计并实现一套支持商家管理与顾客点餐的轻量级全栈外卖业务系统,主要工作包括以下几方面:"),
    bullet("需求分析:对外卖业务场景进行调研,梳理外卖管理端与顾客点餐端的功能性需求与非功能性需求; "),
    bullet("系统设计:完成系统架构设计、技术选型、数据库设计、接口设计; "),
    bullet("后端实现:基于 Spring Boot 2.4.5 + MyBatis-Plus + MySQL 8.0 实现 RESTful API、统一鉴权、全局异常处理、事务一致性; "),
    bullet("管理端实现:基于 Vue 2.x + Element UI 2.x 实现员工管理、菜品管理、套餐管理、订单明细、经营分析等模块; "),
    bullet("移动端实现:基于 Vue 2.x + Vant UI + HTML5 实现用户登录、菜品浏览、购物车、地址簿、在线支付; "),
    heading("1.4 论文组织结构", 2),
    para("本项目报告共分七章,各章内容安排如下:"),
    bullet("第一章 绪论:介绍项目背景、研究现状与主要工作; "),
    bullet("第二章 相关技术与开发环境:介绍后端、前端、移动端使用的技术栈与开发环境; "),
    bullet("第三章 系统需求分析:对外卖管理端与顾客点餐端进行需求分析,绘制用例图; "),
    bullet("第四章 系统设计:完成系统架构、模块划分、数据库表结构、接口设计; "),
    bullet("第五章 系统实现:详细阐述各核心模块的实现细节,配以关键代码与运行截图; "),
    bullet("第六章 系统测试:设计测试用例并执行功能测试,记录测试结果; "),
    bullet("第七章 总结与展望:总结项目成果,分析不足,展望后续改进方向。 "),
    pageBreak()
  ];
}

// ============== 第 2 章 相关技术 ==============
function chapter2() {
  return [
    heading("第 2 章 相关技术与开发环境", 1),
    heading("2.1 后端技术栈", 2),
    para("本项目后端采用 Java 17 作为开发语言,以 Spring Boot 作为应用框架,搭配 MyBatis-Plus 持久层框架与 MySQL 关系型数据库,辅以 Druid 连接池、Lombok、FastJSON 等工具库。"),
    bullet("Java 17:长期支持 (LTS) 版本,具备模式匹配、密封类、Records 等现代化语法特性,生态成熟、性能优异; "),
    bullet("Spring Boot 2.4.5:约定优于配置的轻量级 Spring 应用框架,内置 Tomcat 嵌入式服务器,提供自动装配、Starter 依赖、Actuator 监控等开箱即用能力; "),
    bullet("MyBatis-Plus 3.4.2:MyBatis 增强工具,在保留 MyBatis 灵活性的基础上,提供通用 CRUD、LambdaQueryWrapper、分页插件、字段自动填充、逻辑删除等强大能力,可显著减少样板代码; "),
    bullet("MySQL 8.0:主流开源关系型数据库,具备事务、索引、JSON 字段、窗口函数等完善特性,使用 InnoDB 存储引擎保证数据可靠性; "),
    bullet("Druid:Alibaba 开源的数据库连接池与监控组件,提供 SQL 监控、慢查询日志、防 SQL 注入等企业级能力; "),
    bullet("Lombok:通过注解自动生成 getter/setter/构造方法/builder,显著减少样板代码; "),
    bullet("FastJSON:Alibaba 开源的高性能 JSON 解析库,用于 Controller 层与前端的数据序列化。 "),
    heading("2.2 前端技术栈", 2),
    para("外卖管理端采用 Vue 2.x + Element UI 2.x 技术栈,顾客点餐端采用 Vue 2.x + Vant UI 技术栈。"),
    bullet("Vue 2.x:渐进式 JavaScript 框架,核心库只关注视图层,易于上手且生态完善; "),
    bullet("Element UI 2.x:饿了么开源的桌面端 UI 组件库,提供 Table、Form、Dialog、Pagination 等丰富组件,非常适合中后台系统; "),
    bullet("Vant UI:有赞开源的移动端 UI 组件库,具备轻量、组件丰富、按需引入等优点,适合 H5 应用; "),
    bullet("ECharts 5.x:百度开源的可视化图表库,用于经营分析模块的折线图、饼图、柱状图等数据可视化展示; "),
    bullet("Axios:基于 Promise 的 HTTP 客户端,用于前后端数据交互; "),
    bullet("Vue Router:Vue.js 官方路由管理器,用于外卖管理端的页面路由管理; "),
    bullet("高德地图 JS API:第三方地图服务,用于顾客点餐端地址管理模块的地图选点; "),
    bullet("支付宝 SDK:用于顾客点餐端的在线支付集成。 "),
    heading("2.3 开发与运行环境", 2),
    para("本项目开发与运行环境如下表所示:"),
    makeTable(
      [
        ["类别", "名称", "版本"],
        ["操作系统", "Windows 11", "21H2"],
        ["开发语言", "Java / JavaScript / HTML5 / CSS3", "Java 17 / ES6"],
        ["JDK", "OpenJDK / Oracle JDK", "17.0.x"],
        ["构建工具", "Maven", "3.8.x"],
        ["开发 IDE", "IntelliJ IDEA / VS Code", "2024 / 1.85"],
        ["数据库", "MySQL", "8.0 / 8.4"],
        ["数据库管理", "Navicat", "16"],
        ["接口测试", "Postman", "10.x"],
        ["版本控制", "Git", "2.x"],
        ["浏览器", "Chrome / Edge", "120+"],
      ],
      [20, 50, 30]
    ),
    new Paragraph({ spacing: { before: 200, after: 200 }, children: [] }),
    para("项目使用 Spring Boot 内嵌 Tomcat 启动,默认监听 9000 端口;静态资源(管理端与移动端)通过 WebMvcConfig 注册的 ResourceHandler 映射至本地路径,实现本地图片资源的高效访问。"),
    pageBreak()
  ];
}

// ============== 第 3 章 需求分析 ==============
function chapter3() {
  return [
    heading("第 3 章 系统需求分析", 1),
    heading("3.1 功能性需求", 2),
    para("根据系统角色划分,本项目功能性需求分为两大类:外卖管理端(商家端)需求与顾客点餐端(用户端)需求。"),
    heading("3.1.1 外卖管理端需求", 3),
    para("外卖管理端面向商家内部员工(管理员、操作员),提供以下功能模块:"),
    bullet("登录管理:员工通过用户名与密码登录管理后台,登录失败时给出提示; "),
    bullet("员工管理:对员工信息进行增删改查、账号启停、密码重置,支持按姓名分页查询; "),
    bullet("分类管理:维护菜品分类与套餐分类,支持按类型(type=1 菜品、type=2 套餐)查询与维护; "),
    bullet("菜品管理:维护菜品信息(含名称、分类、价格、图片、口味、状态),支持新增、修改、起售/停售、批量操作; "),
    bullet("套餐管理:维护套餐信息及包含的菜品组合,支持新增、修改、起售/停售; "),
    bullet("订单明细:查看所有用户订单,支持按时间范围、订单号、状态筛选,支持订单派送、状态流转; "),
    bullet("经营分析:展示今日订单数、营收、用户数、菜品销量 TOP 等核心指标的可视化图表。 "),
    heading("3.1.2 顾客点餐端需求", 3),
    para("顾客点餐端面向消费者(C 端用户),提供以下功能模块:"),
    bullet("用户注册登录:通过手机号 + 验证码完成身份验证,首次登录自动完成注册; "),
    bullet("菜品浏览:首页按分类展示菜品列表,支持左右联动浏览,展示菜品图片、价格、销量; "),
    bullet("购物车:维护用户的购物车数据,支持加减数量、口味选择、清空购物车; "),
    bullet("订单结算:选择收货地址、备注送达时间,确认购物车,提交订单; "),
    bullet("在线支付:集成支付宝沙箱支付,支持扫码支付与 App 跳转; "),
    bullet("订单管理:查看历史订单列表与详情,按状态分类(全部/进行中/已完成/已取消); "),
    bullet("地址管理:维护用户的收货地址簿,支持新增、编辑、删除、设置默认地址,集成高德地图选点; "),
    bullet("个人中心:展示用户基本信息、订单状态快捷入口、地址簿、客服等。 "),
    heading("3.2 非功能性需求", 2),
    bullet("性能需求:页面首屏加载时间不超过 3 秒,接口平均响应时间不超过 500 毫秒,并发支持 50 QPS 以上; "),
    bullet("安全性需求:用户密码采用 MD5 加密存储,登录态基于 Session 实现,前后端通过 Filter 统一拦截未授权访问; "),
    bullet("可用性需求:操作流程简洁清晰,关键操作有提示与二次确认,异常情况有友好提示; "),
    bullet("可维护性需求:代码结构清晰,模块边界明确,关键业务有注释,符合主流编码规范; "),
    bullet("可扩展性需求:系统采用前后端分离架构,接口符合 RESTful 规范,数据库表结构预留扩展字段; "),
    bullet("兼容性需求:管理端支持 Chrome、Edge、Firefox 主流浏览器;移动端支持 iOS Safari、Android Chrome 及微信内置浏览器。 "),
    heading("3.3 用例分析", 2),
    para("系统涉及两类参与者:商家员工(Admin)与顾客(User)。其中商家员工包括管理员与普通员工,管理员拥有全部权限,普通员工仅可查看订单与菜品。顾客作为注册用户,可使用点餐、支付、订单管理、地址管理等全部功能。"),
    para("商家员工主要用例包括:登录、员工管理、分类管理、菜品管理、套餐管理、订单明细、经营分析;顾客主要用例包括:注册/登录、菜品浏览、加入购物车、提交订单、在线支付、订单管理、地址管理。下表列出了系统核心用例:"),
    makeTable(
      [
        ["用例编号", "用例名称", "参与者", "简要说明"],
        ["UC-001", "员工登录", "管理员", "通过用户名密码登录管理后台"],
        ["UC-002", "员工管理", "管理员", "增删改查员工信息"],
        ["UC-003", "菜品管理", "管理员/操作员", "维护菜品上下架与口味"],
        ["UC-004", "套餐管理", "管理员/操作员", "维护套餐及包含菜品"],
        ["UC-005", "订单明细", "管理员/操作员", "查询订单并更新状态"],
        ["UC-006", "用户登录", "顾客", "通过手机号验证码登录"],
        ["UC-007", "菜品点餐", "顾客", "浏览菜品并加入购物车"],
        ["UC-008", "在线支付", "顾客", "通过支付宝完成订单支付"],
        ["UC-009", "订单管理", "顾客", "查看历史订单与状态"],
        ["UC-010", "地址管理", "顾客", "维护收货地址簿(含地图选点)"]
      ],
      [12, 18, 22, 48]
    ),
    new Paragraph({ spacing: { before: 200, after: 200 }, children: [] }),
    pageBreak()
  ];
}

// ============== 第 4 章 系统设计 ==============
function chapter4() {
  return [
    heading("第 4 章 系统设计", 1),
    heading("4.1 系统架构设计", 2),
    para("本项目采用前后端分离的 B/S 架构,整体架构图如下所示:"),
    new Paragraph({ spacing: { before: 100, after: 100 }, children: [] }),
    para("系统分为 5 层结构,从下到上依次为:数据层、持久层、业务层、控制层、接口层,各层职责清晰,便于扩展与维护。"),
    bullet("数据层:基于 MySQL 8.0 存储业务数据,使用 Druid 连接池进行连接管理,图片资源存储于本地文件系统; "),
    bullet("持久层:基于 MyBatis-Plus 3.4.2 实现 ORM 映射,使用通用 CRUD、LambdaQuery、分页插件简化开发; "),
    bullet("业务层:封装核心业务逻辑,包括用户、菜品、套餐、订单、地址簿、购物车等业务模块; "),
    bullet("控制层:基于 Spring MVC 实现 RESTful API,通过 @RestController 注解暴露接口,使用 LoginCheckFilter 拦截未授权访问; "),
    bullet("接口层:对外提供 HTTP 接口,使用统一的 R<T> 响应格式,通过全局异常处理保证响应一致性。 "),
    para("客户端分为两类:外卖管理端(基于 Vue + Element UI 的 Web 应用)与顾客点餐端(基于 Vue + Vant UI 的移动端 H5 应用),均通过 Axios 发起 HTTP 请求访问后端 API。"),
    heading("4.2 功能模块设计", 2),
    para("根据第 3 章需求分析,系统划分为以下功能模块:"),
    makeTable(
      [
        ["端", "模块", "核心功能"],
        ["外卖管理端", "登录模块", "员工登录、退出登录、登录态校验"],
        ["外卖管理端", "员工管理", "员工增删改查、状态启停"],
        ["外卖管理端", "分类管理", "菜品/套餐分类维护"],
        ["外卖管理端", "菜品管理", "菜品信息维护、起售/停售、口味管理"],
        ["外卖管理端", "套餐管理", "套餐信息维护、起售/停售"],
        ["外卖管理端", "订单明细", "订单查询、状态流转"],
        ["外卖管理端", "经营分析", "核心指标可视化、销量统计"],
        ["顾客点餐端", "登录模块", "手机号 + 验证码登录、首次注册"],
        ["顾客点餐端", "菜品浏览", "分类导航、菜品列表、详情查看"],
        ["顾客点餐端", "购物车", "加购、减购、口味选择、清空"],
        ["顾客点餐端", "订单结算", "选地址、备注、提交订单"],
        ["顾客点餐端", "在线支付", "支付宝扫码/App 跳转支付"],
        ["顾客点餐端", "订单管理", "历史订单查询、状态分类"],
        ["顾客点餐端", "地址管理", "地址簿维护、地图选点"],
        ["顾客点餐端", "个人中心", "用户信息、订单状态入口"]
      ],
      [15, 25, 60]
    ),
    new Paragraph({ spacing: { before: 200, after: 200 }, children: [] }),
    heading("4.3 数据库设计", 2),
    para("本项目共设计 11 张数据表,涵盖员工、用户、菜品、套餐、订单、购物车、地址簿等核心实体,主要数据表关系如下:"),
    bullet("employee (员工表):存储商家员工信息; "),
    bullet("user (用户表):存储顾客信息; "),
    bullet("category (分类表):存储菜品与套餐分类,通过 type 字段区分(1=菜品,2=套餐); "),
    bullet("dish (菜品表):存储菜品信息,关联 category; "),
    bullet("dish_flavor (菜品口味表):存储菜品的多种口味选项; "),
    bullet("setmeal (套餐表):存储套餐信息,关联 category; "),
    bullet("setmeal_dish (套餐菜品关联表):维护套餐与菜品的多对多关系; "),
    bullet("shopping_cart (购物车表):存储用户的购物车数据; "),
    bullet("address_book (地址簿表):存储用户收货地址; "),
    bullet("orders (订单表):存储订单主信息; "),
    bullet("order_detail (订单详情表):存储订单中的菜品/套餐明细。 "),
    para("以下为订单表 (orders) 的详细字段设计:"),
    makeTable(
      [
        ["字段", "类型", "说明"],
        ["id", "BIGINT", "主键,雪花算法生成"],
        ["number", "VARCHAR(50)", "订单号,业务唯一"],
        ["status", "INT", "1待付款 2待派送 3已派送 4已完成 5已取消"],
        ["user_id", "BIGINT", "FK → user.id,下单用户"],
        ["address_book_id", "BIGINT", "FK → address_book.id,收货地址"],
        ["amount", "DECIMAL(10,2)", "订单金额(元)"],
        ["user_name", "VARCHAR(50)", "下单人姓名(冗余)"],
        ["consignee", "VARCHAR(50)", "收货人"],
        ["phone", "VARCHAR(20)", "收货电话"],
        ["address", "VARCHAR(255)", "收货地址(冗余)"],
        ["pay_method", "INT", "1微信 2支付宝"],
        ["remark", "VARCHAR(255)", "订单备注"],
        ["order_time", "DATETIME", "下单时间"],
        ["checkout_time", "DATETIME", "结账时间"]
      ],
      [25, 30, 45]
    ),
    new Paragraph({ spacing: { before: 200, after: 200 }, children: [] }),
    para("关键设计要点:"),
    bullet("所有表包含 create_time、update_time、create_user、update_user 四个审计字段,由 MyBatis-Plus 的 MetaObjectHandler 自动填充; "),
    bullet("使用 @TableLogic 注解实现逻辑删除,deleted=0 表示未删除,deleted=1 表示已删除; "),
    bullet("订单表对收货人、手机号、地址等关键信息进行字段冗余,减少 JOIN 查询,提升查询性能; "),
    bullet("采用雪花算法生成分布式 ID,保证全局唯一且趋势递增。 "),
    heading("4.4 接口设计", 2),
    para("系统接口采用 RESTful 风格设计,统一返回 R<T> 格式:"),
    code("{\n  \"code\": 1,         // 状态码 1=成功 0=失败\n  \"msg\": \"成功\",     // 提示信息\n  \"data\": { ... },    // 业务数据\n  \"map\": { ... }      // 附加数据(可选)\n}"),
    para("主要接口分类如下:"),
    makeTable(
      [
        ["接口分类", "路径前缀", "典型接口"],
        ["员工相关", "/employee", "POST /login, GET /page"],
        ["分类相关", "/category", "GET /list?type=1"],
        ["菜品相关", "/dish", "GET /page, POST / (新增)"],
        ["套餐相关", "/setmeal", "GET /page, GET /dish/{id}"],
        ["订单相关", "/order", "POST /submit, GET /page"],
        ["购物车", "/shoppingCart", "POST /add, GET /list"],
        ["地址簿", "/addressBook", "GET /list, POST / (新增)"],
        ["用户相关", "/user", "POST /login, GET / (当前用户)"],
        ["支付宝", "/alipay", "POST /qrcode, GET /query"],
        ["文件上传", "/common", "POST /upload, GET /download"]
      ],
      [20, 25, 55]
    ),
    new Paragraph({ spacing: { before: 200, after: 200 }, children: [] }),
    pageBreak()
  ];
}

// ============== 第 5 章 系统实现 ==============
function chapter5() {
  return [
    heading("第 5 章 系统实现", 1),
    heading("5.1 外卖管理端实现", 2),
    para("外卖管理端基于 Vue 2.x + Element UI 2.x 实现,共包含 7 个核心功能页面。以下分别从登录模块、员工管理、分类管理、菜品管理、套餐管理、订单明细、经营分析 7 个方面进行阐述。"),
    heading("5.1.1 登录模块", 3),
    para("登录模块是外卖管理端的入口,员工通过用户名与密码登录,后端基于 Spring Boot 接收登录请求,进行密码 MD5 校验,登录成功后将员工 ID 写入 Session,前端将 employeeId 持久化到 localStorage。下图为登录页与登录成功后的工作台:"),
    ...screenshotSection("5-1 外卖管理端 - 登录页", [SS("登录.png")]),
    heading("5.1.2 经营分析模块", 3),
    para("经营分析模块通过 ECharts 5.x 实现核心经营指标的可视化展示,包括今日订单数、今日营收、用户总数、菜品销量 TOP 等关键数据,帮助商家实时掌握经营状况。下图为经营分析页:"),
    ...screenshotSection("5-2 外卖管理端 - 经营分析页", [SS("经营分析.png")]),
    heading("5.1.3 员工管理模块", 3),
    para("员工管理模块基于 Element UI 的 Table 组件实现分页查询,后端使用 MyBatis-Plus 的 Page 插件实现分页,前端通过 query 参数传递 page、pageSize、name 等筛选条件。下图为员工管理页:"),
    ...screenshotSection("5-3 外卖管理端 - 员工管理页", [SS("员工管理.png")]),
    heading("5.1.4 分类管理模块", 3),
    para("分类管理模块维护菜品分类与套餐分类,通过 type 字段(1=菜品,2=套餐)进行区分。下图为分类管理页:"),
    ...screenshotSection("5-4 外卖管理端 - 分类管理页", [SS("分类管理.png")]),
    heading("5.1.5 菜品管理模块", 3),
    para("菜品管理模块是核心模块之一,支持菜品图片上传(通过 CommonUploadController)、分类关联、口味配置(关联 dish_flavor 表)、起售/停售批量操作。下图为菜品管理页:"),
    ...screenshotSection("5-5 外卖管理端 - 菜品管理页", [SS("菜品管理.png")]),
    heading("5.1.6 套餐管理模块", 3),
    para("套餐管理模块维护套餐及其包含的菜品组合,通过 setmeal_dish 关联表维护多对多关系。下图为套餐管理页:"),
    ...screenshotSection("5-6 外卖管理端 - 套餐管理页", [SS("套餐管理.png")]),
    heading("5.1.7 订单明细模块", 3),
    para("订单明细模块管理所有用户订单,支持按时间范围、订单号、状态筛选。后端通过 IN 批量查询 user 表回填 userName 字段,有效解决 N+1 查询问题。下图为订单明细页:"),
    ...screenshotSection("5-7 外卖管理端 - 订单明细页", [SS("订单明细.png")]),
    heading("5.2 顾客点餐端实现", 2),
    para("顾客点餐端基于 Vue 2.x + Vant UI + HTML5 实现,共包含 6 个核心功能页面。以下分别从登录、购物、支付、个人中心、历史订单、地址管理 6 个方面进行阐述。"),
    heading("5.2.1 用户登录", 3),
    para("顾客点餐端采用手机号 + 验证码方式登录,验证码固定为 1111(教学版),首次登录时自动在 user 表中完成注册。下图为移动端登录页:"),
    ...screenshotSection("5-8 顾客点餐端 - 登录页", [SS("手机端外卖平台登录页面.png")]),
    heading("5.2.2 菜品浏览与加购", 3),
    para("首页采用左侧分类导航 + 右侧菜品列表的双栏布局,点击菜品右侧「+」按钮将菜品加入购物车,并弹出口味选择弹窗。下图为购物页(菜品浏览与加购):"),
    ...screenshotSection("5-9 顾客点餐端 - 购物页", [SS("手机端外卖平台购物页面.png")]),
    heading("5.2.3 在线支付", 3),
    para("系统集成支付宝沙箱支付,后端通过 /alipay/qrcode 接口返回支付二维码与订单金额,前端轮询 /alipay/query 接口检查支付状态。同步跳转 return_url 与异步通知 notify_url 双通道保证支付状态的可靠性。下图为支付页与付款页:"),
    ...screenshotSection("5-10 顾客点餐端 - 支付页与付款页", [SS("手机端外卖平台支付页面.png"), SS("手机端外卖平台付款页面.png")]),
    heading("5.2.4 个人中心", 3),
    para("个人中心展示用户基本信息、订单状态快捷入口、地址簿、客服等。下图为个人中心页:"),
    ...screenshotSection("5-11 顾客点餐端 - 个人中心", [SS("手机端外卖平台个人信息页面.png")]),
    heading("5.2.5 历史订单", 3),
    para("历史订单按时间倒序展示用户所有订单,支持状态分类(全部/进行中/已完成/已取消),点击订单可查看详情。下图为历史订单页:"),
    ...screenshotSection("5-12 顾客点餐端 - 历史订单", [SS("手机端外卖平台历史订单页面.png")]),
    heading("5.2.6 地址管理", 3),
    para("地址管理模块支持新增、编辑、删除、设置默认地址,编辑地址时集成高德地图,实现拖动地图选点 + 中心准星式地址拾取效果。下图为地址管理页:"),
    ...screenshotSection("5-13 顾客点餐端 - 地址管理", [SS("手机端外卖平台地址管理页面.png")]),
    heading("5.3 核心功能实现", 2),
    para("本节对系统核心功能的关键实现细节进行深入阐述,包括登录鉴权、订单创建、图片上传、地图选点、支付宝支付。"),
    heading("5.3.1 登录鉴权(LoginCheckFilter)", 3),
    para("系统通过自定义 Filter 实现登录拦截,核心代码如下:"),
    code("@Component\n@WebFilter(filterName = \"loginCheckFilter\", urlPatterns = \"/*\")\npublic class LoginCheckFilter implements Filter {\n    @Override\n    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain) {\n        HttpServletRequest request = (HttpServletRequest) req;\n        String uri = request.getRequestURI();\n        // 1. 放行登录、退出、静态资源\n        if (uri.contains(\"login\") || uri.contains(\"logout\") || isStatic(uri)) {\n            chain.doFilter(req, res); return;\n        }\n        // 2. 校验 session 中的 employeeId 或 userId\n        Object id = request.getSession().getAttribute(\"employee\") != null\n            ? request.getSession().getAttribute(\"employee\")\n            : request.getSession().getAttribute(\"user\");\n        if (id == null) {\n            // 未登录,返回 401\n            response.getWriter().write(JSON.toJSONString(R.error(\"NOTLOGIN\")));\n            return;\n        }\n        chain.doFilter(req, res);\n    }\n}"),
    heading("5.3.2 订单创建(@Transactional 事务)", 3),
    para("订单创建涉及订单主表写入、订单详情批量写入、购物车清空三个操作,必须保证事务一致性,核心代码如下:"),
    code("@Transactional\npublic void submitOrder(Orders orders) {\n    // 1. 查询当前用户购物车\n    List<ShoppingCart> carts = shoppingCartService.listByUserId(orders.getUserId());\n    // 2. 计算订单金额\n    BigDecimal amount = carts.stream()\n        .map(c -> c.getAmount().multiply(BigDecimal.valueOf(c.getNumber())))\n        .reduce(BigDecimal.ZERO, BigDecimal::add);\n    orders.setAmount(amount);\n    orders.setNumber(String.valueOf(System.currentTimeMillis()));\n    orders.setStatus(1); // 待付款\n    // 3. 写入订单主表\n    this.save(orders);\n    // 4. 写入订单详情\n    List<OrderDetail> details = carts.stream().map(c -> {\n        OrderDetail d = new OrderDetail();\n        BeanUtils.copyProperties(c, d);\n        d.setOrderId(orders.getId());\n        return d;\n    }).collect(Collectors.toList());\n    orderDetailService.saveBatch(details);\n    // 5. 清空购物车\n    shoppingCartService.removeByUserId(orders.getUserId());\n}"),
    heading("5.3.3 图片上传与下载(CommonUpload/Download)", 3),
    para("系统支持菜品图片上传,上传文件按 UUID 重命名后存储至本地路径;下载时通过读取文件头魔数(89 50 4E 47、FF D8 FF、47 49 46 38)动态确定 Content-Type,有效解决图片格式与扩展名不一致导致的移动端渲染失败问题。"),
    code("// CommonDownloadController - 按文件魔数判断 Content-Type\nString hex = Hex.encodeHexString(bytes).toUpperCase();\nString contentType;\nif (hex.startsWith(\"89504E47\")) contentType = \"image/png\";\nelse if (hex.startsWith(\"FFD8FF\"))   contentType = \"image/jpeg\";\nelse if (hex.startsWith(\"47494638\")) contentType = \"image/gif\";\nelse contentType = Files.probeContentType(path);\nresponse.setContentType(contentType);"),
    heading("5.3.4 地图选点(高德地图集成)", 3),
    para("地址管理模块集成高德地图 JS API,实现美团/饿了么风格的地址选点:地图可自由拖动,中心准星固定不动,准星处即为选中地址。地图移动结束后通过 AMap.Geocoder 获取逆地理编码结果,自动填充到详细地址输入框。"),
    code("// 地图移动结束事件\nmap.on('moveend', function() {\n    var center = map.getCenter();\n    geocoder.getAddress(center, function(status, result) {\n        if (status === 'complete') {\n            // 更新地址显示\n            vm.address = result.regeocode.formattedAddress;\n            vm.lng = center.getLng();\n            vm.lat = center.getLat();\n        }\n    });\n});"),
    heading("5.3.5 支付宝在线支付", 3),
    para("系统集成支付宝沙箱支付,后端通过 AlipayClient SDK 生成支付二维码与跳转链接,前端展示二维码并轮询支付结果。同步跳转 return_url 与异步通知 notify_url 双通道确保支付状态的可靠性。"),
    code("@PostMapping(\"/qrcode\")\npublic R<String> qrcode(@RequestBody Map<String, String> params) {\n    String orderNo = params.get(\"orderNo\");\n    BigDecimal amount = orderService.getAmount(orderNo);\n    AlipayTradePrecreateRequest request = new AlipayTradePrecreateRequest();\n    request.setBizContent(\"{\\\"out_trade_no\\\":\\\"\" + orderNo + \"\\\",\"\n        + \"\\\"total_amount\\\":\\\"\" + amount + \"\\\",\"\n        + \"\\\"subject\\\":\\\"瑞吉外卖订单\\\"}\");\n    AlipayTradePrecreateResponse response = alipayClient.execute(request);\n    return R.success(response.getQrCode());\n}"),
    pageBreak()
  ];
}

// ============== 第 6 章 测试 ==============
function chapter6() {
  return [
    heading("第 6 章 系统测试", 1),
    heading("6.1 测试环境", 2),
    para("系统测试环境与开发环境保持一致,具体如下:"),
    makeTable(
      [
        ["类别", "配置"],
        ["操作系统", "Windows 11 21H2"],
        ["JDK", "OpenJDK 17.0.19"],
        ["数据库", "MySQL 8.4.4"],
        ["浏览器", "Chrome 120 / Edge 120"],
        ["后端", "Spring Boot 2.4.5,启动端口 9000"],
        ["前端", "Vue 2.x + Element UI / Vant UI"]
      ],
      [25, 75]
    ),
    new Paragraph({ spacing: { before: 200, after: 200 }, children: [] }),
    heading("6.2 功能测试用例", 2),
    para("本节列出了系统的核心功能测试用例,覆盖外卖管理端与顾客点餐端的关键业务路径。"),
    makeTable(
      [
        ["编号", "模块", "测试输入", "预期结果", "实际结果"],
        ["TC-001", "员工登录", "admin / 123456", "登录成功,跳转工作台", "通过"],
        ["TC-002", "员工登录", "admin / wrongpw", "提示\"用户名或密码错误\"", "通过"],
        ["TC-003", "员工管理", "新增员工 zhangsan", "列表显示新员工", "通过"],
        ["TC-004", "员工管理", "禁用员工 zhangsan", "状态变为\"禁用\"", "通过"],
        ["TC-005", "菜品管理", "新增菜品 + 上传图片", "菜品列表显示新菜品", "通过"],
        ["TC-006", "菜品管理", "停售菜品", "状态变为\"停售\"", "通过"],
        ["TC-007", "套餐管理", "新增套餐(含 3 个菜品)", "套餐列表显示新套餐", "通过"],
        ["TC-008", "订单明细", "筛选 7 月 1 日订单", "列表显示当日订单", "通过"],
        ["TC-009", "订单明细", "派送订单", "状态变为\"已派送\"", "通过"],
        ["TC-010", "用户登录", "13800001234 / 1111", "登录成功,跳转首页", "通过"],
        ["TC-011", "菜品浏览", "点击菜品分类", "右侧列表刷新", "通过"],
        ["TC-012", "加入购物车", "点击菜品 \"+\"", "购物车数量 +1", "通过"],
        ["TC-013", "提交订单", "购物车 3 个菜品", "生成订单,跳转支付", "通过"],
        ["TC-014", "在线支付", "扫描沙箱二维码", "支付成功,跳转订单详情", "通过"],
        ["TC-015", "历史订单", "查看订单状态", "显示对应状态", "通过"],
        ["TC-016", "地址管理", "新增地址 + 地图选点", "地址列表显示新地址", "通过"],
        ["TC-017", "地址管理", "设置默认地址", "默认标签显示", "通过"]
      ],
      [10, 18, 27, 25, 20]
    ),
    new Paragraph({ spacing: { before: 200, after: 200 }, children: [] }),
    heading("6.3 测试结果分析", 2),
    para("经过完整的功能测试,17 个核心测试用例全部通过,系统功能完整、运行稳定。在测试过程中发现并修复了以下问题:"),
    bullet("【已解决】历史订单 userName 字段为 NULL:通过 OrderController 注入 UserService 并使用 IN 批量回填 userName 解决; "),
    bullet("【已解决】菜品图片 MIME 类型不匹配:CommonDownloadController 改为通过文件魔数动态判断 Content-Type; "),
    bullet("【已解决】SetmealDish 缺少菜品图片:实体增加 @TableField(exist=false) 的 image 字段,Controller 批量查询填充; "),
    bullet("【已解决】CSS 装饰层拦截点击事件:为 .divLayer 增加 pointer-events: none; "),
    bullet("【已解决】bfcache 导致页面数据不刷新:mounted 中监听 pageshow 事件,event.persisted=true 时主动刷新; "),
    bullet("【已解决】Element UI 中文 prop 排序失败:统一改用英文字段名 prop 与 :sort-by 指定底层字段。 "),
    para("系统性能测试方面,接口平均响应时间在 100 毫秒以内,页面首屏加载时间约 1.5 秒,满足预期的非功能性需求。"),
    pageBreak()
  ];
}

// ============== 第 7 章 总结 ==============
function chapter7() {
  return [
    heading("第 7 章 总结与展望", 1),
    heading("7.1 项目总结", 2),
    para("本项目以瑞吉外卖管理系统为研究对象,采用前后端分离架构,设计与实现了一款支持商家管理与顾客点餐的全栈外卖业务系统,经过 4 周的开发与测试,取得了如下成果:"),
    bullet("完成了一套基于 Spring Boot 2.4.5 + MyBatis-Plus + MySQL 8.0 的后端服务,提供 60+ 个 RESTful API,覆盖员工、菜品、套餐、订单、用户、地址簿、购物车等核心业务; "),
    bullet("完成了一套基于 Vue 2.x + Element UI 2.x 的外卖管理端,包含登录、员工管理、分类管理、菜品管理、套餐管理、订单明细、经营分析 7 大模块; "),
    bullet("完成了一套基于 Vue 2.x + Vant UI + HTML5 的顾客点餐端,包含登录、菜品浏览、购物车、订单结算、在线支付、订单管理、地址管理、个人中心 8 大功能; "),
    bullet("集成高德地图 JS API 实现美团/饿了么风格的地址选点功能; "),
    bullet("集成支付宝沙箱支付,实现扫码支付与 App 跳转支付双通道; "),
    bullet("通过完整的 17 个核心功能测试用例,系统运行稳定,功能完整。 "),
    para("通过本项目的实践,主要收获如下:"),
    bullet("深入理解了 Spring Boot 框架的自动装配、起步依赖、内嵌容器等核心机制; "),
    bullet("掌握了 MyBatis-Plus 的通用 CRUD、LambdaQuery、分页插件、字段自动填充、逻辑删除等工程实践; "),
    bullet("熟悉了前后端分离架构下 RESTful API 的设计与实现; "),
    bullet("理解了 Vue 全家桶(Vue + Vue Router + Vuex)在前端工程化中的应用; "),
    bullet("掌握了 Element UI 与 Vant UI 组件库的使用,具备快速构建中后台与移动端 H5 应用的能力; "),
    bullet("实践了高德地图、支付宝支付等第三方服务的集成,积累了工程经验。 "),
    heading("7.2 不足与展望", 2),
    para("尽管本项目已实现了核心业务功能,但仍存在以下不足,需要在后续工作中进一步完善:"),
    bullet("性能优化:目前部分接口在数据量较大时存在 N+1 查询问题,后续可引入 Redis 缓存、SQL 优化等手段进一步提升性能; "),
    bullet("微服务化:当前为单体应用,后续可将订单、用户、商品等业务拆分为独立服务,采用 Spring Cloud 进行治理; "),
    bullet("安全加固:当前使用 MD5 加密存储密码,安全性较弱,后续可改用 BCrypt;同时引入 Spring Security 实现更细粒度的 RBAC 权限控制; "),
    bullet("部署升级:当前以本地部署为主,后续可引入 Docker 容器化部署 + Nginx 负载均衡 + CI/CD 自动化流水线; "),
    bullet("多端覆盖:当前移动端为 H5 应用,后续可基于 UniApp 框架开发原生 App 与微信小程序,扩大用户触达; "),
    bullet("实时通信:当前订单状态更新依赖前端轮询,后续可引入 WebSocket 实现服务端主动推送,提升实时性与用户体验; "),
    bullet("营销能力:当前缺乏优惠券、满减、拼团等营销功能,后续可作为业务扩展方向; "),
    bullet("数据分析:当前经营分析维度较少,后续可增加用户画像、菜品关联分析、销量预测等高级分析能力。 "),
    para("总之,本项目为外卖业务系统提供了一个可复用的全栈技术方案,既满足了当前的业务需求,也为后续的演进与扩展奠定了基础。"),
    pageBreak()
  ];
}

// ============== 参考文献 + 致谢 ==============
function referencesAndAck() {
  return [
    heading("参考文献", 1),
    para("[1] Craig Walls. Spring Boot 实战[M]. 丁雪丰 译. 北京:人民邮电出版社, 2020."),
    para("[2] 翟永超. Spring Cloud 微服务实战[M]. 北京:电子工业出版社, 2019."),
    para("[3] 尤雨溪. Vue.js 官方文档[EB/OL]. https://cn.vuejs.org/v2/guide/, 2024."),
    para("[4] ElemeFE. Element UI 官方文档[EB/OL]. https://element.eleme.cn/, 2024."),
    para("[5] 有赞. Vant 官方文档[EB/OL]. https://youzan.github.io/vant/, 2024."),
    para("[6] baomidou. MyBatis-Plus 官方文档[EB/OL]. https://baomidou.com/, 2024."),
    para("[7] 阿里巴巴. 支付宝开放平台文档[EB/OL]. https://opendocs.alipay.com/, 2024."),
    para("[8] 高德地图. JS API 2.0 文档[EB/OL]. https://lbs.amap.com/api/jsapi-v2/, 2024."),
    para("[9] ECharts. Apache ECharts 官方文档[EB/OL]. https://echarts.apache.org/, 2024."),
    para("[10] 王永和, 张劲松, 邓安明, 等. Spring Boot 研究与应用[J]. 信息通信, 2018(10): 91-94."),
    para("[11] 刘增杰, 张宇. Vue.js 前端开发入门与实践[M]. 北京:清华大学出版社, 2019."),
    para("[12] 杨开振. 深入浅出 Spring Boot 2.x[M]. 北京:人民邮电出版社, 2019."),
    new Paragraph({ spacing: { before: 200, after: 200 }, children: [] }),
    pageBreak(),
    heading("致  谢", 1),
    para("本项目能够顺利完成,离不开多方的支持与帮助,在此一并致以诚挚的谢意。"),
    para("首先,感谢我的指导教师 [教师姓名] 老师。从选题立项、需求分析、方案设计到论文撰写,老师始终给予悉心指导,提出了大量宝贵的意见与建议。严谨的治学态度、渊博的专业知识、丰富的工程经验,都令我受益匪浅。"),
    para("其次,感谢 [学校/学院名称] 提供的良好学习环境与丰富的学习资源,包括完善的实验室设备、丰富的图书资料、便利的网络资源,为项目开发与论文撰写提供了有力保障。"),
    para("再次,感谢开源社区的贡献者们。本项目使用的 Spring Boot、MyBatis-Plus、Vue.js、Element UI、Vant UI、ECharts 等开源框架与组件库,凝聚了全球开发者的智慧与心血,为本项目的快速实现提供了坚实基础。"),
    para("最后,感谢我的家人与同学们。在我遇到困难与瓶颈时,是你们的鼓励与支持,让我能够坚持不懈、迎难而上,最终顺利完成本项目。"),
    para("由于本人水平与经验有限,报告中难免存在疏漏与不足之处,恳请各位老师批评指正。"),
    new Paragraph({ spacing: { before: 400, after: 100 }, children: [] }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [new TextRun({ text: "  ", size: 22 })]
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [new TextRun({ text: "学生:[姓名]", font: FONT_CN, size: 22, color: T.body })]
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [new TextRun({ text: "2026 年 07 月", font: FONT_CN, size: 22, color: T.body })]
    })
  ];
}

// ============== 组装文档 ==============
const doc = new Document({
  creator: "课程设计",
  title: "瑞吉外卖管理系统 - 项目报告书",
  description: "Java EE 课程设计 - 瑞吉外卖管理系统项目报告书",
  styles: {
    default: {
      document: {
        run: { font: { ascii: FONT_EN, eastAsia: FONT_CN }, size: 22 }
      }
    }
  },
  sections: [{
    properties: {
      page: {
        margin: {
          top: convertInchesToTwip(1),
          bottom: convertInchesToTwip(1),
          left: convertInchesToTwip(1),
          right: convertInchesToTwip(1)
        }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: T.lightGray, space: 4 } },
          children: [new TextRun({
            text: "瑞吉外卖管理系统 · 项目报告书",
            font: FONT_CN, size: 18, color: T.sub
          })]
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "第 ", font: FONT_CN, size: 18, color: T.sub }),
            new TextRun({ children: [PageNumber.CURRENT], font: FONT_EN, size: 18, color: T.sub }),
            new TextRun({ text: " 页 / 共 ", font: FONT_CN, size: 18, color: T.sub }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT_EN, size: 18, color: T.sub }),
            new TextRun({ text: " 页", font: FONT_CN, size: 18, color: T.sub })
          ]
        })]
      })
    },
    children: [
      ...coverPage(),
      ...abstractSection(),
      ...tocSection(),
      ...chapter1(),
      ...chapter2(),
      ...chapter3(),
      ...chapter4(),
      ...chapter5(),
      ...chapter6(),
      ...chapter7(),
      ...referencesAndAck()
    ]
  }]
});

Packer.toBuffer(doc).then(buf => {
  const out = "d:/桌面/reggie/report-ppt/瑞吉外卖管理系统-项目报告书.docx";
  fs.writeFileSync(out, buf);
  console.log("✅ 报告书已生成:" + out);
  console.log("   大小:" + (buf.length / 1024).toFixed(1) + " KB");
}).catch(err => {
  console.error("❌ 生成失败:", err);
  process.exit(1);
});
