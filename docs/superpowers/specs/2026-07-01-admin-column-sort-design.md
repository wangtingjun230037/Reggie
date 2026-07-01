# 管理员端列头排序功能设计

- 日期: 2026-07-01
- 范围: 管理员端 5 个列表页
- 实现方式: 前端排序（仅当前页）

## 1. 背景与目标

管理员端的 5 个列表页（菜品、套餐、员工、订单、分类管理）当前均不支持列头点击排序，所有 `el-table-column` 都未配置 `sortable` 属性。

**目标**：为这 5 个页面中有 `prop` 的数据列启用 Element UI 内置的前端排序能力，让管理员可以点击列头对当前页数据排序。

## 2. 决策记录

| 决策点 | 选择 | 理由 |
|--------|------|------|
| 排序范围 | 全部 5 个页面 | 用户要求统一支持 |
| 排序方式 | 前端排序（仅当前页） | 用户选择，实现简单，无需改后端 |
| 可排序列 | 仅有 prop 的数据列（方案 A） | 用户选择最小改动方案 |
| 图片/操作列 | 不排序 | 非数据列，无意义 |

## 3. 各页面可排序列清单

### 3.1 菜品管理 (`backend/page/food/list.html`)

| 列 | prop | sortable | 说明 |
|----|------|----------|------|
| 菜品名称 | name | ✅ | |
| 图片 | image | ❌ | 非数据列 |
| 菜品分类 | categoryName | ✅ | |
| 售价 | (无 prop，template) | ❌ | 方案 A 不处理 template 列 |
| 售卖状态 | (无 prop，template) | ❌ | 方案 A 不处理 template 列 |
| 最后操作时间 | updateTime | ✅ | |
| 操作 | (无 prop) | ❌ | 非数据列 |

### 3.2 套餐管理 (`backend/page/combo/list.html`)

| 列 | prop | sortable | 说明 |
|----|------|----------|------|
| 套餐名称 | name | ✅ | |
| 图片 | image | ❌ | 非数据列 |
| 套餐分类 | categoryName | ✅ | |
| 套餐价 | (无 prop，template) | ❌ | 方案 A 不处理 template 列 |
| 售卖状态 | (无 prop，template) | ❌ | 方案 A 不处理 template 列 |
| 最后操作时间 | updateTime | ✅ | |
| 操作 | (无 prop) | ❌ | 非数据列 |

### 3.3 员工管理 (`backend/page/member/list.html`)

| 列 | prop | sortable | 说明 |
|----|------|----------|------|
| 员工姓名 | name | ✅ | |
| 账号 | username | ✅ | |
| 手机号 | phone | ✅ | |
| 账号状态 | (无 prop，template) | ❌ | 方案 A 不处理 template 列 |
| 操作 | (无 prop) | ❌ | 非数据列 |

### 3.4 订单管理 (`backend/page/order/list.html`)

| 列 | prop | sortable | 说明 |
|----|------|----------|------|
| 订单号 | number | ✅ | |
| 订单状态 | status（修复后） | ✅ | 当前 prop 错误值为"订单状态"中文，需修复为 status |
| 用户 | userName | ✅ | |
| 手机号 | phone | ✅ | |
| 地址 | address | ✅ | |
| 下单时间 | orderTime | ✅ | |
| 实收金额 | (无 prop，template) | ❌ | 方案 A 不处理 template 列 |
| 操作 | (无 prop) | ❌ | 非数据列 |

### 3.5 分类管理 (`backend/page/category/list.html`)

| 列 | prop | sortable | 说明 |
|----|------|----------|------|
| 分类名称 | name | ✅ | |
| 分类类型 | type | ✅ | |
| 操作时间 | updateTime | ✅ | |
| 排序 | sort | ✅ | |
| 操作 | (无 prop) | ❌ | 非数据列 |

## 4. 顺带修复的 Bug

**订单管理页订单状态列 prop 错误** ([order/list.html 第 67 行](file:///d:/桌面/reggie/src/main/resources/backend/page/order/list.html#L67))：

```html
<!-- 修复前 -->
<el-table-column prop="订单状态" label="订单状态">

<!-- 修复后 -->
<el-table-column prop="status" label="订单状态">
```

当前 `prop` 值是中文"订单状态"，不是任何数据字段，该列无法正确取值。修复为 `status` 后既符合数据结构，也才能支持排序。

## 5. 技术实现细节

### 5.1 实现方式

为每个可排序列的 `el-table-column` 添加 `sortable` 属性（不带值），启用 Element UI 内置前端排序。

```html
<el-table-column prop="name" label="菜品名称" sortable></el-table-column>
```

### 5.2 排序行为

- `sortable`（无值）= 前端排序，不触发后端请求
- 排序仅对当前页已加载的数据生效，不跨页
- 首次点击列头升序，再次点击降序，第三次点击取消排序
- Element UI 自动处理字符串、数字、日期类型的比较

### 5.3 不改动的部分

- 不修改任何 Vue methods 逻辑
- 不修改后端接口
- 不修改分页参数
- 不修改表格数据加载流程

## 6. 测试要点

1. 每个页面的可排序列点击列头，数据应按升序/降序/取消三态切换
2. 图片列、操作列、template 渲染的状态/价格列不应出现排序箭头
3. 订单状态列修复 prop 后，排序应按 status（1-5 数字）正确排序
4. 翻页后排序状态会重置（tableData 被重新赋值，Element UI 回到默认未排序状态，属预期行为）
5. 排序与搜索、分页不冲突
