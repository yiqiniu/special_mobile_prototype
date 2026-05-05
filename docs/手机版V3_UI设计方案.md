# 后台管理手机版 V3 UI 设计方案

## 一、设计目标

### 1.1 要解决的核心问题

| 问题 | 现状 | V3 方案 |
|------|------|---------|
| 导航照搬后台模块 | V1 以"订单/门店/商品"划分，用户需频繁切换 | 按**用户任务流**重新组织导航 |
| 权限与 UI 脱节 | V1 未明确权限如何影响 UI | 构建**权限驱动渲染引擎**，按钮级精确控制 |
| 多角色适配差 | 销售、督导、管理层共用同一套导航 | 导航项根据权限**动态出现/消失** |
| 商品码入口太重 | 一物一码作为一个独立底部Tab | 降级为**业务模块内的子入口** |
| 预存订单定位模糊 | 混在普通订单下，主链路不清晰 | 预存订单独立为**一级子模块** |

### 1.2 设计原则

1. **权限即导航** — 用户能看到什么，完全由后端 `app_perms` 决定
2. **角色自适应** — 一个 App 适配所有角色，不建多套 App
3. **任务优先** — 按"今天我要做什么"组织页面，不是按"后台有什么模块"
4. **桌面友好** — Pad 端同一套代码，响应式布局

---

## 二、全新导航架构

### 2.1 导航方案

**顶部导航栏结构：**

```
┌──────────────────────────────────────┐
│  ← 返回   页面标题          👤 头像  │
│                               (菜单) │
└──────────────────────────────────────┘
```

- **右上角**：用户头像，点击弹出"我的"抽屉菜单（个人信息、设置、权限说明、退出登录）
- AI 助手不再放在顶部，而是独立为底部 Tab

**底部固定 4 个一级 Tab：**

```
┌──────────┬──────────┬──────────┬──────────┐
│  工作台   │  业务    │  客户    │  AI      │
│ (Workspace)│(BizOps) │(Customer)│ (AI)    │
└──────────┴──────────┴──────────┴──────────┘
```

#### 对比原 V2 方案的变化

| 项 | V2 方案 | V3 方案 | 理由 |
|----|--------|---------|------|
| Tab 1 | 工作台 | **工作台** | 保留，作为首页入口 |
| Tab 2 | 订单 | **业务（四分组）** | 从"订单"扩为"全部业务"，内部分订单/客户/统计/其他四组 |
| Tab 3 | 客户 | **客户** | 保留，作为客户列表快捷入口；完整的客户管理功能在"业务→客户分组"内 |
| Tab 4 | 我的 | **AI** | 我的移至右上角头像入口；AI 是高频独立工具需独立 Tab |
| 我的 | 底部导航 | **右上角头像** | 使用频率不高，不占底部导航，点击头像弹出抽屉菜单 |
| 发现 | 存在 | **取消** | 未来新功能直接放入业务的"其他"分组，无需独立容器 |
| 申请授权 | 客户Tab下 | **业务→客户分组** | 整合进业务模块，与客户管理同级 |

### 2.2 各 Tab 内容结构

#### 2.2.1 工作台（首页）

```
工作台
├── 📊 今日概况                    → 始终可见
│   销售额、订单数、客户数、待付款、待发货
├── 📋 今日待办（动态聚合）          → 按权限显示内容
│   ├── 待审核授权申请（N条）       → 需 permission: 'customer/logs_verify'
│   ├── 待发货订单（N条）           → 需 permission: 'order/order_deliver'
│   ├── 待处理线下收款（N条）        → 需 permission: 'order/order_offline_page'
│   └── 待跟进客户（N条）           → 需 permission: 'customer/user_edit'
└── 📈 趋势卡片（本周/本月对比）     → 始终可见
```

**关于快捷操作：** 不在工作台预设快捷操作网格。如果后续需要，为用户提供可自定义的快捷入口配置页面，每个企业/角色可按需配置。入口在"我的"→"快捷设置"。

#### 2.2.2 业务（瀑布流架构）

业务页采用瀑布流布局，所有分组垂直排列，无需切换 Tab，向下滚动即可看到全部功能：

```
业务（向下滚动——每行4个，紧凑布局）
┌──────────────────────────────┐
│ 🔍 搜索订单/客户...（全局搜索）│
├──────────────────────────────┤
│ 📦 订单                       │
│ ┌───┐ ┌───┐ ┌───┐ ┌───┐    │
│ │订单│ │预存│ │线下│ │售后│    │
│ │管理│ │订单│ │收款│ │管理│    │
│ └───┘ └───┘ └───┘ └───┘    │
├──────────────────────────────┤
│ 👥 客户                       │
│ ┌───┐ ┌───┐                 │
│ │客户│ │申请│                 │
│ │管理│ │授权│                 │
│ └───┘ └───┘                 │
├──────────────────────────────┤
│ 📊 统计                       │
│ ┌───┐ ┌───┐                 │
│ │今日│ │销售│                 │
│ │概况│ │报表│                 │
│ └───┘ └───┘                 │
├──────────────────────────────┤
│ 🏷️ 其他（商品码管理）         │
│ ┌───┐ ┌───┐ ┌───┐ ┌───┐    │
│ │桶码│ │箱码│ │内码│ │桶码│    │
│ │批次│ │批次│ │批次│ │查询│    │
│ └───┘ └───┘ └───┘ └───┘    │
└──────────────────────────────┘
```

**权限规则：**
- 每个分组根据用户的权限动态显示/隐藏
- 分组内的每个模块按权限渲染入口
- 如果某个分组下没有任何可用模块，隐藏整个分组
- 如果所有分组都隐藏，隐藏整个"业务"Tab

#### 2.2.3 客户（底部快捷入口）

客户 Tab 作为客户列表的快捷入口，完整的客户管理（含申请授权、门店人员）在"业务→客户分组"内。

```
客户
├── 🔍 搜索（门店名/联系人/手机号）
└── 客户列表（与业务→客户分组共享数据）
    ├── 客户卡片：名称、联系人、手机号、授权品牌、状态
    └── 点击进入客户详情（含门店人员）
```

**权限规则：** 客户 Tab 的显示受 `customer/user_page` 权限控制。

#### 2.2.4 AI 助手

```
AI 助手
├── 💬 新建会话                    → 始终可见
│   ├── 预制问题列表（常用业务问题）
│   ├── 自由输入提问
│   └── 历史会话列表
├── 📋 上下文感知                    → 基于当前页面
│   ├── 从工作台进入 → 可问"今天销售额多少"
│   ├── 从订单进入 → 可问"待发货订单有哪些"
│   └── 从客户进入 → 可问"幸福母婴店的情况"
└── 📖 帮助与反馈
    ├── 常见问题
    └── 意见反馈
```

#### 2.2.4 我的（右上角头像——抽屉式弹窗）

点击右上角头像弹出，不占底部导航。

```
我的（弹出抽屉）
├── 👤 个人信息卡片                → 始终可见
│   ├── 头像、姓名、手机号
│   └── 角色/部门
│
├── ⚙️ 设置                        → 始终可见
│   ├── 账号与安全
│   ├── 暗黑模式切换
│   ├── 快捷操作设置（如果实现）
│   ├── 清理缓存
│   ├── 关于
│   └── 退出登录
│
├── ℹ️ 当前权限说明                 → 始终可见
│   └── 显示当前登录账号拥有的权限列表
│
└── 📖 帮助中心                     → 始终可见
    ├── 操作指南
    └── 意见反馈
```

---

## 三、权限驱动架构（核心设计）

### 3.1 整体流程

```
App 启动
  │
  ├─→ 检查本地 Token
  │     ├─ 有效 → 调用 loginInfo 获取用户信息 + app_perms
  │     └─ 无效 → 跳转登录页
  │
  ├─→ PermissionProvider (全局状态)
  │     ├─ 存储 app_perms Map<String, bool>
  │     ├─ 提供 hasPermission(perm) 方法
  │     └─ 驱动 NavigationBuilder 动态构建导航
  │
  └─→ 渲染 UI
        ├─ 底部导航 → 按权限显示 Tab
        ├─ 页面内容 → 按权限显示操作按钮/入口
        └─ 路由拦截 → 无权限页面跳转时提示
```

### 3.2 权限数据结构

```dart
// 后端返回的权限格式（示例）
// 来自 platformAdmin.loginInfo 的 app_perms
{
  "order:page": true,
  "order:info": true, 
  "order:save": true,
  "order:pay_offline": true,
  "order:deliver": false,    // 该用户无发货权限
  "order:cancel": true,
  "order:stored:page": true,
  "order:stored:use": true,
  "order:offline:page": true,
  "order:offline:save": false, // 该用户无新增收款权限
  "customer:page": true,
  "customer:logs:page": true,
  "customer:logs:verify": true,
  "customer:logs:recheck": false,
  "product:batch:page": false,
  ...
}
```

### 3.3 前端权限引擎设计

```dart
// 核心判断方法
abstract class PermissionEngine {
  /// 判断单个权限
  bool has(String perm);
  
  /// 判断是否拥有任一权限
  bool hasAny(List<String> perms);
  
  /// 判断是否拥有全部权限
  bool hasAll(List<String> perms);
  
  /// 获取某个模块下的所有可用权限列表
  List<String> getModulePerms(String module);
}

// 导航可见性判断
class NavVisibility {
  /// Tab 是否可见：该 Tab 下至少有一个子模块可用
  static bool tabVisible(String tabName, PermissionEngine engine);
  
  /// 子入口是否可见
  static bool entryVisible(String perm, PermissionEngine engine);
  
  /// 操作按钮是否可见
  static bool actionVisible(String perm, PermissionEngine engine);
}
```

### 3.4 权限颗粒度映射表

| 位置 | 权限标识 | 控制内容 |
|------|---------|---------|
| 底部 Tab | `order:page \|\| order:stored:page \|\| order:offline:page \|\| product:batch:page` | "业务" Tab 显示 |
| 底部 Tab | `customer:page \|\| customer:logs:page` | "客户" Tab 显示 |
| 工作台快捷入口 | `order:save` | "新建订单"按钮 |
| 工作台快捷入口 | `order:offline:save` | "线下收款"按钮 |
| 工作台快捷入口 | `customer:logs:save` | "申请授权"按钮 |
| 工作台快捷入口 | `product:batch:create` | "生成桶码"按钮 |
| 订单列表 | `order:save` | 底部"新建订单"FAB |
| 订单列表操作 | `order:pay_offline` | 行内"去付款"按钮 |
| 订单列表操作 | `order:deliver` | 行内"发货"按钮 |
| 订单列表操作 | `order:cancel` | 行内"作废"按钮 |
| 订单详情操作 | `order:deliver` | "发货/取消发货"按钮区 |
| 授权列表操作 | `customer:logs:verify` | "去审核"按钮 |
| 授权详情操作 | `customer:logs:verify` | "审核通过/驳回"按钮区 |
| 授权详情操作 | `customer:logs:recheck` | "二审"按钮区 |

### 3.5 权限降级策略

当用户无某权限时，不是简单隐藏，而是降级处理：

| 场景 | 有权限 | 无权限 |
|------|-------|--------|
| 订单列表行操作 | 显示"发货""作废"按钮 | 只显示"查看详情"，操作按钮隐藏 |
| 新建订单 | 显示 FAB + 快捷入口 | 隐藏所有新建入口 |
| 审核授权 | 显示"去审核"入口 | 详情页不展示审核按钮，只读查看 |
| 客户编辑 | 详情页显示"编辑"按钮 | 详情页只读模式 |
| Tab 完全无权限 | 显示 Tab | **隐藏整个 Tab** |

---

## 四、登录与安全方案

### 4.1 登录流程

```
┌─────────────────────────────┐
│        登录页                │
│                             │
│   📱 手机号输入框            │
│   [ 获取验证码 ] 倒计时      │
│   🔢 验证码输入框            │
│                             │
│   [       登  录        ]   │
│                             │
│  上次登录: 138****1234      │
└─────────────────────────────┘
```

### 4.2 Token 生命周期

```
登录成功
  ├─ 存储 token + refresh_token (Flutter SecureStorage)
  ├─ 存储手机号 (SharedPreferences)
  │
  ├─→ 每次请求自动携带 token
  │
  ├─→ 收到 401
  │     ├─ 自动调用 refresh_token
  │     ├─ 成功 → 更新本地 token + refresh_token
  │     └─ 失败 → 清除本地登录态 → 跳转登录页
  │
  └─→ App 启动
        ├─ 读取本地 token
        ├─ 尝试静默请求 loginInfo
        ├─ 成功 → 进入首页
        └─ 失败 → 跳转登录页
```

### 4.3 异常处理

| 异常场景 | 用户看到的内容 |
|---------|--------------|
| 验证码错误 | 提示"验证码不正确，请重新输入" |
| 验证码过期 | 提示"验证码已过期，请重新获取" |
| 手机号无权限 | 提示"当前手机号无后台管理权限，请联系管理员" |
| 账号被禁用 | 提示"账号已被禁用，请联系管理员" |
| 网络异常 | SnackBar "网络连接异常" + 重试按钮 |
| Session 过期 | 底部弹出"登录已失效，请重新登录" → 跳转登录页 |

---

## 五、各模块核心页面布局

### 5.1 工作台首页

```
┌──────────────────────────────────────┐
│  📅 2026年5月4日 周一           👤   │  ← 我的入口
├──────────────────────────────────────┤
│ ┌────今日概况────┐                    │
│ │ 销售额  ¥12,800                     │
│ │ 订单数  24 单  客户 18 家           │
│ │ 待付款  ¥3,200  待发货 5 单         │
│ └────────────────┘                    │
├──────────────────────────────────────┤
│ 📋 今日待办 (3)                       │
│ ┌─────────────────────────────────┐  │
│ │ 📝 待审核授权申请   2条  →       │  │ ← 有 verify 权限才显示
│ │ 📦 待发货订单       3条  →       │  │ ← 有 deliver 权限才显示
│ │ 💰 待处理收款       1条  →       │  │ ← 有 offline 权限才显示
│ └─────────────────────────────────┘  │
├──────────────────────────────────────┤
│ 📊 本周趋势                           │
│ ┌─────────────────────────────────┐  │
│ │   ▓▓▓▓▓░░  ↑12%                 │  │
│ │   销售额对比上周                   │  │
│ └─────────────────────────────────┘  │
└──────────────────────────────────────┘
```

### 5.2 订单列表页

```
┌──────────────────────────────┐
│ ← 业务      订单管理    🔍   │
├──────────────────────────────┤
│ [全部] [待付款] [待提交] [待发货]   │  ← 水平滚动标签
│ [待导入] [已完成] [售后中] [已作废]  │     (共9个状态Tab)
├──────────────────────────────┤
│ ┌─ 订单号: ORD202605040001 ─┐│
│ │  客户: 幸福母婴店          ││
│ │  💰 ¥3,680     ⏳ 待付款  ││
│ │  📦 倍耀香808g×3 🕐 10:30││
│ │           [去付款] [详情]  ││ ← 去付款需 pay_offline 权限
│ └───────────────────────────┘│
│ ┌─ 订单号: ORD202605040002 ─┐│
│ │  客户: 阳光宝贝            ││
│ │  💰 ¥5,200     ✅ 已付款  ││
│ │  📦 倍乐壮808g×5 🕐 09:15││
│ │           [发货] [详情]    ││ ← 发货需 deliver 权限
│ └───────────────────────────┘│
│ ┌─ 订单号: ORD202605030015 ─┐│
│ │  客户: 爱婴坊              ││
│ │  💰 ¥2,400     ❌ 已作废  ││
│ │  📦 倍乐高808g×2 🕐 昨天  ││
│ │                    [详情]  ││
│ └───────────────────────────┘│
│                              │
│    ┌──────────────────┐      │
│    │  + 新建订单 (FAB) │      │ ← 需有 save 权限
│    └──────────────────┘      │
└──────────────────────────────┘
```

**订单状态对照表（来自 vspecial order.vue）：**

| 状态值 | 标签 | 说明 |
|-------|------|------|
| 99 | 全部 | 所有订单 |
| 0 | 待付款 | 未支付 |
| 1 | 待提交 | 已填单未提交 |
| 2 | 待发货 | 已付款待发货 |
| 5 | 待导入 | 待导入系统 |
| 6 | 导入异常 | 导入失败 |
| 8 | 已完成 | 交易完成 |
| 11 | 售后中 | 退款/售后处理中 |
| 9 | 已作废 | 已取消 |

### 5.3 订单详情页

```
┌──────────────────────────────┐
│ ← 订单列表    订单详情        │
├──────────────────────────────┤
│ ┌─── 状态卡片 ────┐          │
│ │  已付款          │          │
│ │  等待发货        │          │
│ │  物流: SF1234567890        │
│ └─────────────────┘          │
├──────────────────────────────┤
│ 📋 基础信息                   │
│   订单号: ORD202605040001    │
│   订单类型: 普通订单          │
│   客户: 幸福母婴店            │
│   联系人: 李芳 138****5678   │
│   下单员工: 张明              │
│   下单时间: 2026-05-04 10:30  │
│   备注: 急单，请尽快发货      │
├──────────────────────────────┤
│ 🛒 商品明细 (buy_list)        │
│ ┌─────────────────────────┐  │
│ │ 倍耀香 808g    3箱       │  │
│ │ 箱规: 6罐/箱  ¥1,200/箱 │  │
│ │               小计 ¥3,600│  │
│ └─────────────────────────┘  │
│ 🎁 赠品 (gift_list)           │
│ ┌─────────────────────────┐  │
│ │ 倍乐壮试饮装 2罐        │  │
│ │ └─赠品明细: 活动赠送     │  │  ← gift_detail[]
│ └─────────────────────────┘  │
├──────────────────────────────┤
│ 💰 支付信息                   │
│   商品金额:    ¥3,600        │
│   优惠:        -¥200         │
│   运费:        ¥0            │
│   ─────────────────          │
│   应付金额:    ¥3,400        │
│   已付金额:    ¥0            │   ← pay_balance, pay_coupon
│   待付金额:    ¥3,400        │
├──────────────────────────────┤
│ 📦 物流信息                   │
│   物流公司: 顺丰速运          │
│   运单号: SF1234567890       │
│   物流状态: 运输中           │
├──────────────────────────────┤
│ 🏷️ 桶码信息                   │
│   关联桶码: TC202605040001.. │
│   状态: 已出库               │
├──────────────────────────────┤
│ 📝 操作记录                   │
│   10:30 张明 创建订单         │
│   10:35 系统 支付成功         │
├──────────────────────────────┤
│                              │
│ ┌──────┐ ┌──────┐ ┌──────┐  │
│ │ 发货  │ │作废  │ │更多  │  │ ← 按钮按权限动态显示
│ └──────┘ └──────┘ └──────┘  │
└──────────────────────────────┘
```

**订单详情数据字段（来自 vspecial order-order-info.vue）：**

| 字段 | 说明 | 类型 |
|------|------|------|
| `buy_list[]` | 主商品列表 | Array |
| `gift_list[]` | 赠品列表（含 gift_detail 子数组） | Array |
| `pay_balance` | 余额支付金额 | Number |
| `pay_coupon` | 优惠券金额 | Number |
| `sum_money` | 订单总金额 | Number |
| `status` | 订单状态码 | Number |
| `order_type_title` | 订单类型名称 | String |
| `refund_status` | 退款状态 | Number |

### 5.4 下单页

```
┌──────────────────────────────┐
│ ← 订单列表    新建订单    完成 │
├──────────────────────────────┤
│ 👤 客户                        │
│ ┌──────────────────────────┐ │
│ │ 选择客户 >               │ │
│ └──────────────────────────┘ │
│ 📍 收货门店                   │
│ ┌──────────────────────────┐ │
│ │ 选择门店 >               │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ 🛒 商品列表                    │
│ ┌─ 倍耀香 808g ─────────────┐│
│ │ 箱规: 6罐/箱              ││
│ │ 单价: ¥1,200/箱           ││
│ │         [─]  3  [+] 箱    ││
│ │                  小计¥3,600││
│ └───────────────────────────┘│
│ ┌─ 倍乐壮 808g ─────────────┐│
│ │ 箱规: 6罐/箱              ││
│ │ 单价: ¥1,000/箱           ││
│ │         [─]  0  [+] 箱    ││
│ │                  小计¥0   ││ 
│ └───────────────────────────┘│
│  [+ 添加商品]                 │
├──────────────────────────────┤
│ 🎁 赠品计算                    │
│ ┌──────────────────────────┐ │
│ │ 📌 系统已匹配赠品         │ │
│ │ 倍乐壮试饮装 × 2罐       │ │
│ │ [重新计算]                │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ 📝 备注                       │
│ ┌──────────────────────────┐ │
│ │ 输入备注信息...           │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ 📊 订单汇总                   │
│   主品: 3箱                   │
│   赠品: 1项 共2罐             │
│   商品金额: ¥3,600            │
│   应付金额: ¥3,400            │
├──────────────────────────────┤
│  [下单并去付款]  [仅下单]     │
└──────────────────────────────┘
```

### 5.5 申请授权页

```
┌──────────────────────────────┐
│ ← 客户        新建申请    完成 │
├──────────────────────────────┤
│ 🏷️ 授权品牌                   │
│ ┌──────────────────────────┐ │
│ │ 选择品牌 >               │ │
│ └──────────────────────────┘ │
│ 📱 授权手机                   │
│ ┌──────────────────────────┐ │
│ │ 输入手机号        [校验]  │ │
│ └──────────────────────────┘ │
│ 👤 客户来源                   │
│ ┌──────────────────────────┐ │
│ │ 请选择 >                 │ │
│ └──────────────────────────┘ │
│ 🏪 门店名称                   │
│ ┌──────────────────────────┐ │
│ │ 请输入门店名称             │ │
│ └──────────────────────────┘ │
│ 👤 客户姓名                   │
│ ┌──────────────────────────┐ │
│ │ 请输入客户姓名             │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ 📷 资质图片（必传）            │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐ │
│ │📷  │ │📷  │ │📷  │ │📷  │ │
│ │营业│ │门头│ │店内│ │承诺│ │
│ │执照│ │照  │ │照  │ │书  │ │
│ └────┘ └────┘ └────┘ └────┘ │
├──────────────────────────────┤
│ 📍 授权地址                   │
│ ┌──────────────────────────┐ │
│ │ 搜索地址...      [搜索]   │ │
│ └──────────────────────────┘ │
│ 确认地址: XX省XX市XX区XX路   │
│                              │
│ 📌 [地图预览区域]             │
│    ┌──────────────────┐      │
│    │    🗺️ 地图组件    │      │
│    │    📍 当前定位点   │      │
│    └──────────────────┘      │
├──────────────────────────────┤
│ 📝 申请备注                   │
│ ┌──────────────────────────┐ │
│ │ 经营时间、门店数、...    │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│  [ 提交申请 ]                 │
└──────────────────────────────┘
```

### 5.6 商品码管理主列表

```
┌──────────────────────────────┐
│ ← 业务        商品码管理     │
├──────────────────────────────┤
│ [桶码批次] [箱码批次] [内码批次]  │  ← 水平Tab切换
├──────────────────────────────┤
│ 🔍 搜索批次编号/商品名        │
├──────────────────────────────┤
│ ┌─ 批次: P20260504001 ──────┐│
│ │  商品: 倍耀香 808g        ││
│ │  批号: 20260501            ││
│ │  总码数: 6,500  箱规: 6   ││
│ │  📅 生产日期: 2026-05-01  ││
│ │  ✅ 质检: 已上传   生成: ✅  ││
│ │     [编辑日期] [质检] [下载]││ ← 操作按钮
│ └───────────────────────────┘│
│ ┌─ 批次: P20260503002 ──────┐│
│ │  商品: 倍乐壮 808g        ││
│ │  批号: 20260503            ││
│ │  总码数: 3,200  箱规: 6   ││
│ │  📅 生产日期: 2026-05-03  ││
│ │  ⚠️ 质检: 未上传 生成: 待生成││
│ │     [生成] [编辑日期] [质检] ││
│ └───────────────────────────┘│
│                              │
│    ┌──────────────────┐      │
│    │ + 新建批次 (FAB)  │      │ ← 需有 batch:save 权限
│    └──────────────────┘      │
└──────────────────────────────┘
```

### 5.7 新建桶码批次（含快速算码）

```
┌──────────────────────────────┐
│ ← 商品码管理    新建桶码批次   │
├──────────────────────────────┤
│ 🏷️ 商品                       │
│ ┌──────────────────────────┐ │
│ │ 选择商品 >               │ │
│ └──────────────────────────┘ │
│ 📋 商品批次                   │
│ ┌──────────────────────────┐ │
│ │ 输入批次号                 │ │
│ └──────────────────────────┘ │
│ 📦 箱规                       │
│ ┌──────────────────────────┐ │
│ │ 6 罐/箱                   │ │
│ └──────────────────────────┘ │
│ ⚖️ 克数                       │
│ ┌──────────────────────────┐ │
│ │ 808 g                     │ │
│ └──────────────────────────┘ │
├─────────── 快速算码 ──────────┤
│ 🏭 生产吨数                   │
│ ┌──────────────────────────┐ │
│ │ 3.5 吨                    │ │
│ └──────────────────────────┘ │
│ 📊 计算结果                   │
│ 理论码数: 4,332              │
│ 整箱基础码数: 4,320          │
│ 预留码数: 500                │
│ ┌──────────────────────────┐ │
│ │ ★ 推荐总码数: 4,820  [采用]│ │
│ └──────────────────────────┘ │
│ 📦 约 803 箱                 │
│ 💡 提示: 当前推荐最接近整箱数 │
├──────────────────────────────┤
│ 🔢 总码数（可手动调整）        │
│ ┌──────────────────────────┐ │
│ │ 4820                      │ │
│ └──────────────────────────┘ │
│ 📦 箱数: 803箱（自动计算）    │
├──────────────────────────────┤
│ 📝 备注                       │
│ ┌──────────────────────────┐ │
│ │ 可选                     │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│  [ 保存并生成码 ]  [ 仅保存 ]│
└──────────────────────────────┘
```

---

## 六、权限配置的可视化体现

### 6.1 不同角色看到的 App 差异

| 角色 | 工作台 | 业务 | 客户 | AI | 可看到的功能 |
|------|--------|------|------|-----|------------|
| 区域销售 | 概况+待办 | 订单+客户+统计 | 客户列表 | AI助手 | 下单、收款、客户管理 |
| 督导/市场 | 概况+待办 | 客户(授权审核)+统计 | 客户列表 | AI助手 | 审核、数据查看 |
| 收款人员 | 概况 | 订单(线下收款仅) | (隐藏) | AI助手 | 仅收款相关 |
| 区域负责人 | 概况+待办 | 全部四分组 | 客户列表 | AI助手 | 完整业务管理 |
| 管理层 | 概况 | 统计+(可配置) | (可配置) | AI助手 | 数据总览 |

### 6.2 权限不足时的 UI 表现

```
场景：用户无 "order:deliver" 权限

✅ 正确做法：
┌──────────────────┐
│ 订单详情页         │
│ [付款] [作废]     │  ← "发货"按钮不渲染
└──────────────────┘

❌ 错误做法：
┌──────────────────┐
│ 订单详情页         │
│ [付款] [发货] [作废]│
│ 点击发货 → "无权限"│  ← 不要先展示再拒绝
└──────────────────┘
```

**核心原则：无权限的操作按钮应直接不渲染，而不是渲染后弹窗提示无权限。**

### 6.3 权限缓存与刷新

```
权限生命周期
├─ 登录时: 从 loginInfo 获取全量 app_perms
├─ 存储: PermissionProvider 持有内存中
├─ 变更: 用户重新登录后获取最新权限
├─ 异常: 接口返回 403 → 主动刷新权限
└─ 覆盖: "我的"页提供权限查看入口
```

---

## 七、Pad 端适配策略

### 7.1 响应式布局方案

```
手机 (width < 600dp)         Pad (width >= 600dp)
┌──────────────┐            ┌──────────────────────────┐
│  单列滚动     │            │  侧边栏    │   主内容区   │
│              │            │  ┌──────┐  │ ┌──────────┐ │
│  列表        │            │  │ 列表  │  │ │ 详情     │ │
│              │            │  │      │  │ │          │ │
│  ─────────   │            │  │      │  │ │          │ │
│  详情        │            │  │      │  │ │          │ │
│              │            │  └──────┘  │ └──────────┘ │
└──────────────┘            └──────────────────────────┘
```

### 7.2 各模块 Pad 差异

| 模块 | 手机 | Pad |
|------|------|-----|
| 列表页 | 全屏列表，点入详情 | 左列表右详情，双栏 |
| 下单页 | 单列滚动表单 | 左表单右商品预览 |
| 审核页 | 滚动查看资料+底部操作 | 左资料卡片右地图+操作面板 |
| 商品码列表 | 列表+底部操作 | 列表+右侧直出操作按钮 |
| 核销页 | 简化流程 | 完整表格+明细对照 |

---

## 八、组件体系规划

### 8.1 通用业务组件

```
lib/widgets/
├── permission/
│   ├── permission_builder.dart     # 权限驱动 Widget 包装器
│   ├── permission_tab.dart         # 权限 Tab 组件
│   └── permission_action.dart      # 权限按钮组件
├── common/
│   ├── status_badge.dart           # 状态标签（待付款/已发货/已作废）
│   ├── empty_state.dart            # 空状态占位
│   ├── error_state.dart            # 错误状态占位
│   ├── loading_overlay.dart        # 加载遮罩
│   ├── search_bar.dart             # 搜索栏
│   ├── filter_chips.dart           # 筛选标签组
│   ├── date_range_picker.dart      # 时间范围选择器
│   └── confirm_dialog.dart         # 确认弹窗
├── order/
│   ├── order_card.dart             # 订单卡片
│   ├── order_status_badge.dart     # 订单状态标签
│   └── gift_calc_section.dart      # 赠品计算区
└── customer/
    ├── customer_card.dart          # 客户卡片
    ├── auth_status_badge.dart      # 授权状态标签
    └── image_upload_grid.dart      # 图片上传网格
```

### 8.2 PermissionBuilder 核心实现思路

```dart
/// 权限包装器：有权限才渲染 child
class PermissionBuilder extends StatelessWidget {
  final String permission;
  final Widget child;
  
  /// 无权限时显示的替代组件（默认 SizedBox.shrink）
  final Widget? fallback;
  
  @override
  Widget build(BuildContext context) {
    final engine = PermissionProvider.of(context);
    if (engine.has(permission)) {
      return child;
    }
    return fallback ?? SizedBox.shrink();
  }
}

// 使用示例
PermissionBuilder(
  permission: 'order:deliver',
  child: ElevatedButton(
    onPressed: () => deliverOrder(),
    child: Text('发货'),
  ),
)
```

---

## 九、颜色与视觉风格

基于 Material Design 3 (M3) 色彩体系，品牌色为主色调：

```dart
// 品牌色 - 深蓝稳重（适合企业管理工具）
seed: Color(0xFF1565C0), // Blue 800

// 扩展语义色
status: {
  pending:    Color(0xFFFFA726), // 待处理 - 橙色
  approved:   Color(0xFF66BB6A), // 已通过 - 绿色
  rejected:   Color(0xFFEF5350), // 已驳回 - 红色
  draft:      Color(0xFFBDBDBD), // 草稿 - 灰色
}

// 导航栏
bottomNav: {
  active:   Color(0xFF1565C0), // 选中态
  inactive: Color(0xFF9E9E9E), // 未选中
}
```

### 9.1 暗黑模式适配

M3 的 `ColorScheme.fromSeed()` 内置暗黑模式支持，无需手动定义暗色色板：

```dart
// 亮色模式
final lightScheme = ColorScheme.fromSeed(
  seed: Color(0xFF1565C0),
  brightness: Brightness.light,
);

// 暗色模式（自动衍生自同一 seed 色）
final darkScheme = ColorScheme.fromSeed(
  seed: Color(0xFF1565C0),
  brightness: Brightness.dark,
);
```

**暗黑模式下的特殊考虑：**

| 场景 | 注意事项 |
|------|---------|
| 状态标签 | 橙色/绿色/红色在深色背景上需提高饱和度确保可读性 |
| 商品图片/品牌Logo | 在暗色卡片上需加浅色边框或阴影，避免与背景融合 |
| 扫码/条形码 | 相机预览界面需保持亮色，不跟随暗黑模式切换 |
| 图表/趋势线 | 浅色线条 + 深色背景，保持数据可读 |
| 表单输入框 | 边框对比度 ≥ 4.5:1，符合 WCAG AA 标准 |
| 底部导航 | 使用 `surfaceTint` 或 `elevation` 区分选中态 |

**切换策略：**

```
默认: 跟随系统设置（MediaQuery.platformBrightness）
用户可选: 在"设置"中手动切换
  ├─ 跟随系统
  ├─ 始终亮色
  └─ 始终暗色
```

Material Design 3 的动态取色能力允许后续根据品牌需求一键换色。

---

## 十、实施路线图建议

```
Phase 1 - 基础架构（预估 2周）
├─ Flutter 工程初始化
├─ 网络层封装（Token 管理 + 签名）
├─ PermissionProvider 实现
├─ 登录页 + Token 刷新
└─ 导航框架（动态 Tab）

Phase 2 - 工作台 + 订单模块（预估 3周）
├─ 工作台首页
├─ 订单列表 + 详情
├─ 下单页 + 赠品计算
├─ 线下收款全流程
└─ 预存订单

Phase 3 - 客户 + 商品码（预估 3周）
├─ 客户列表 + 详情
├─ 申请授权 + 审核
├─ 门店导购管理
├─ 商品码批次管理
└─ 桶码归属查询

Phase 4 - 我的 + AI + Pad（预估 2周）
├─ 个人中心 + 设置
├─ AI 助手模块
├─ Pad 响应式适配
└─ 性能优化
```

---

---

## 十一、对接 vplatform 框架的完整方案

### 11.1 框架分析结论

基于对 `/Users/jianboguo/Work/www/vue/vplatform` 框架源码的分析，梳理出以下关键结论。

### 11.2 请求签名流程（Flutter 端实现）

```
框架原名：vplatform（Vue3 + Pinia + Axios）
后端：yqn_special（PHP + ThinkPHP）

┌─────────────────────────────────────────────────────────┐
│  Flutter App                             vplatform 规范  │
├─────────────────────────────────────────────────────────┤
│  1. 启动时调用 common/secret_info                       │
│     GET /platform/common/secret_info                    │
│     返回: {secret_key, secret_version, serv_time}       │
│                                                         │
│  2. 本地计算 diffTime = serv_time - local_unix_time     │
│     存储 secret_key、secret_version                     │
│                                                         │
│  3. 每次请求生成 device 头                              │
│     device = "{client_scene}|{app_version}|{client_id}|{secret_version}"  │
│     例: "mobile|1.0.0|uuid-xxx|v1"                      │
│                                                         │
│  4. 生成签名 sign 头                                     │
│     GET 请求:                                           │
│       params 按 key 排序 → key1val1key2val2             │
│     POST 请求:                                          │
│       body 整体 JSON.stringify                          │
│                                                         │
│  5. 计算 MD5                                            │
│     timestamp = now_unix + diffTime                     │
│     beforeSign = secret_key + sortedStr + timestamp + secret_key  │
│     sign = MD5(beforeSign).toUpperCase() + timestamp    │
│                                                         │
│  6. 请求头携带:                                         │
│     Authorization: Bearer {token}                       │
│     sign: {计算出的 sign 值}                             │
│     device: {device 字符串}                              │
│     app-user-id: "special" (固定值，标识应用)             │
└─────────────────────────────────────────────────────────┘
```

### 11.3 签名 Flutter 实现参考

```dart
// Flutter 签名实现
import 'dart:convert';
import 'package:crypto/crypto.dart';

class SignService {
  String _secretKey = '';
  String _secretVersion = '';
  int _diffTime = 0;
  String _clientId = '';  // 本地 UUID，持久化存储
  
  // 初始化（App启动时调用）
  Future<void> init() async {
    _clientId = await _getOrCreateClientId();
    final secret = await _fetchSecretInfo();
    _secretKey = secret['secret_key'];
    _secretVersion = secret['secret_version'];
    final serverTime = int.parse(secret['serv_time']);
    _diffTime = serverTime - (DateTime.now().millisecondsSinceEpoch ~/ 1000);
  }
  
  // 生成签名
  String sign(String method, Map<String, dynamic>? params, Map<String, dynamic>? data) {
    final timestamp = (DateTime.now().millisecondsSinceEpoch ~/ 1000 + _diffTime).toString();
    final sortedStr = _sortParams(method, params, data);
    final beforeSign = '$_secretKey$sortedStr$timestamp$_secretKey';
    final md5 = md5.convert(utf8.encode(beforeSign)).toString().toUpperCase();
    return '$md5$timestamp';
  }
  
  String _sortParams(String method, Map<String, dynamic>? params, Map<String, dynamic>? data) {
    if (method == 'get' && params != null) {
      final keys = params.keys.toList()..sort();
      return keys.map((k) {
        var val = params[k];
        if (val is List) val = val.join(',');
        if (val is Map) val = jsonEncode(val);
        return '$k$val';
      }).join('');
    } else if (method == 'post' && data != null) {
      return jsonEncode(data);
    }
    return '';
  }
  
  // Device 头
  String get deviceHeader {
    return 'mobile|1.0.0|$_clientId|$_secretVersion';
  }
}
```

### 11.4 Token 与登录流程（Flutter 端实现）

```
后端真实接口（来自 platform-admin.ts）:
  POST /platform/admin/login           → 登录（可支持账号密码或手机验证码）
  POST /platform/admin/refresh_token    → 刷新 Token
  GET  /platform/admin/login_info      → 获取用户信息 + 权限

token 存储方式（来自 Vue 源码）:
  token        → Cookies（设过期时间）
  refresh_token → localStorage（永不过期）

Flutter 对应实现:
  token        → flutter_secure_storage（安全存储）
  refresh_token → flutter_secure_storage
```

### 11.5 权限数据真实格式

来自 `platformAdmin.loginInfo` 返回的 `app_perms` 结构：

```dart
// 后端实际返回的 app_perms 结构
// 来自 admin.ts 的 handleAdminLoginInfo
[
  { "app_id": "special", "perm": "order/order_page" },
  { "app_id": "special", "perm": "order/order_save" },
  { "app_id": "special", "perm": "order/order_deliver" },
  { "app_id": "special", "perm": "order/order_cancel" },
  { "app_id": "special", "perm": "order/order_offline_page" },
  { "app_id": "special", "perm": "customer/user_page" },
  { "app_id": "special", "perm": "customer/logs_verify" },
  { "app_id": "special", "perm": "customer/logs_second_recheck" },
  ...
]

// Flutter 端处理
class PermissionService {
  // app_id → [perm1, perm2, ...]
  final Map<String, List<String>> _appPerms = {};
  
  void setPerms(List<dynamic> appPerms) {
    _appPerms.clear();
    for (final item in appPerms) {
      final appId = item['app_id'] as String;
      final perm = item['perm'] as String;
      _appPerms.putIfAbsent(appId, () => []);
      _appPerms[appId]!.add(perm);
    }
  }
  
  /// 检查当前 app（special）是否有某权限
  bool has(String perm) {
    final perms = _appPerms['special'] ?? [];
    return perms.contains(perm);
  }
  
  /// 或逻辑：任一权限即可
  bool hasAny(List<String> perms) {
    return perms.any((p) => has(p));
  }
  
  /// 与逻辑：全部权限都需要
  bool hasAll(List<String> perms) {
    return perms.every((p) => has(p));
  }
}
```

### 11.6 权限标识与路由 rule 的真实对应关系

后端路由文件的 `rule` 字段就是权限标识。以下是完整的映射表（基于 `order_route.php`、`customer_route.php`、`product_route.php` 等路由文件）：

| 权限标识 (`rule`) | 所属模块 | 对应后端路由 | auth 级别 |
|------------------|---------|-------------|----------|
| `order/order_page` | 订单管理 | order.order/page | PERMISSION |
| `order/order_save` | 订单管理 | order.order/save | PERMISSION |
| `order/order_info` | 订单管理 | order.order/info | LOGIN |
| `order/order_pay_offline` | 订单管理 | order.order/pay_offline | PERMISSION |
| `order/order_deliver` | 订单管理 | order.order/deliver | PERMISSION |
| `order/order_cancel` | 订单管理 | order.order/cancel | PERMISSION |
| `order/order_cancel_deliver` | 订单管理 | order.order/cancel_deliver | PERMISSION |
| `order/order_pay_list` | 订单管理 | order.order/pay_list | LOGIN |
| `order/order_pay_info` | 订单管理 | order.order/pay_info | LOGIN |
| `order/order_gift_list_v2` | 订单管理 | order.order/gift_list_v2 | LOGIN |
| `order/order_logistics_traces` | 订单管理 | order.order/logistics_traces | LOGIN |
| `order/order_bucket_codes` | 订单管理 | order.order/bucket_codes | PERMISSION |
| `order/order_edit_field` | 订单管理 | order.order/edit_field | PERMISSION |
| `order/order_stored_page` | 预存订单 | order.order_stored_product/page | PERMISSION |
| `order/order_stored_info` | 预存订单 | order.order_stored_product/info | LOGIN |
| `order/order_stored_save` | 预存订单 | order.order_stored_product/save | PERMISSION |
| `order/order_stored_cancel` | 预存订单 | order.order_stored_product/cancel | PERMISSION |
| `order/order_stored_pay_info` | 预存订单 | order.order_stored_product/pay_info | LOGIN |
| `order/order_stored_pay_offline` | 预存订单 | order.order_stored_product/pay_offline | PERMISSION |
| `order/order_stored_used_info` | 预存订单 | order.order_stored_product/used_info | PERMISSION |
| `order/order_stored_swap_product_list` | 预存订单 | order.order_stored_product/swap_product_list | LOGIN |
| `order/order_stored_activity_info` | 预存订单 | order.order_stored_product/activity_info | LOGIN |
| `order/order_stored_finish` | 预存订单 | order.order_stored_product/finish | PERMISSION |
| `order/order_offline_page` | 线下收款 | order.order_staff/page | PERMISSION |
| `order/order_offline_save` | 线下收款 | order.order_staff/save | PERMISSION |
| `order/order_offline_admin_pay` | 线下收款 | order.order_staff/admin_pay | PERMISSION |
| `order/order_offline_qrcode` | 线下收款 | order.order_staff/qrcode | LOGIN |
| `order/order_offline_used` | 线下收款 | order.order_staff/used | PERMISSION |
| `order/order_offline_used_list` | 线下收款 | order.order_staff/used_list | PERMISSION |
| `order/order_offline_cancel` | 线下收款 | order.order_staff/cancel | PERMISSION |
| `order/order_offline_recheck` | 线下收款 | order.order_staff/recheck | PERMISSION |
| `customer/user_page` | 客户管理 | customer.user/page | PERMISSION |
| `customer/user_list` | 客户管理 | customer.user/list | LOGIN |
| `customer/user_info` | 客户管理 | customer.user/info | LOGIN |
| `customer/user_edit` | 客户管理 | customer.user/edit | PERMISSION |
| `customer/user_change_bind` | 客户管理 | customer.user/change_bind | PERMISSION |
| `customer/user_edit_status` | 客户管理 | customer.user/edit_status | PERMISSION |
| `customer/user_map_search` | 客户管理 | customer.user/map_search | LOGIN |
| `customer/user_money_log_page` | 客户管理 | customer.user/money_log_page | LOGIN |
| `customer/logs_page` | 授权管理 | customer.logs/page | PERMISSION |
| `customer/logs_info` | 授权管理 | customer.logs/info | LOGIN |
| `customer/logs_save` | 授权管理 | customer.logs/save | PERMISSION |
| `customer/logs_verify` | 授权管理 | customer.logs/verify | PERMISSION |
| `customer/logs_del` | 授权管理 | customer.logs/del | PERMISSION |
| `customer/logs_second_recheck` | 授权管理 | customer.logs/second_recheck | PERMISSION |
| `customer/customer_view_user_page` | 门店人员 | customer.customer_view_user/page | LOGIN |
| `product/factory_batch_page` | 桶码批次 | product.factory_batch/page | PERMISSION |
| `product/factory_batch_save` | 桶码批次 | product.factory_batch/save | PERMISSION |
| `product/factory_batch_create_codes` | 桶码批次 | product.factory_batch/create_codes | PERMISSION |
| `product/factory_batch_quality_report` | 桶码批次 | product.factory_batch/quality_report | PERMISSION |
| `product/factory_bucket_batch_edit` | 桶码批次 | product.factory_bucket_batch/edit | PERMISSION |
| `product/box_batch_page` | 箱码批次 | product.box_batch/page | PERMISSION |
| `product/box_batch_save` | 箱码批次 | product.box_batch/save | PERMISSION |
| `product/box_batch_create_codes` | 箱码批次 | product.box_batch/create_codes | PERMISSION |
| `product/inner_batch_page` | 内码批次 | product.inner_batch/page | PERMISSION |
| `product/inner_batch_save` | 内码批次 | product.inner_batch/save | PERMISSION |
| `product/inner_batch_create_codes` | 内码批次 | product.inner_batch/create_codes | PERMISSION |
| `product/codes_info` | 桶码查询 | product.codes/info | LOGIN |
| `product/codes_page` | 桶码查询 | product.codes/page | PERMISSION |
| `stat/day_staff_general` | 今日概况 | stat.day/staff_general | LOGIN |

> **关于 auth 级别说明（来自路由配置的 `meta.auth`）：**
> - `REQUEST_AUTH_PERMISSION`（值=0）：需要登录 + 具有该权限标识 → Flutter 需检查对应 perm
> - `REQUEST_AUTH_LOGIN`（值=1）：只需登录，不需要特定权限 → Flutter 有 token 即可访问
> - `REQUEST_AUTH_NO`（值=2）：免登录 → Flutter 不需要 token
>
> Flutter 端对于 `REQUEST_AUTH_LOGIN` 级别的接口，不需要在 `app_perms` 中检查，有登录态即可。

### 11.7 Flutter 请求层架构图

```dart
// 请求层完整链路

// 1. Dio 实例配置
final dio = Dio(BaseOptions(
  baseUrl: 'https://platform-api.yqnmy.com',
  headers: {'app-user-id': 'special'},
));

// 2. 请求拦截器 - 自动添加签名和 Token
dio.interceptors.add(InterceptorsWrapper(
  onRequest: (options, handler) {
    // 添加 device 头
    options.headers['device'] = signService.deviceHeader;
    
    // 添加 Token
    final token = await tokenService.getToken();
    if (token != null) {
      options.headers['Authorization'] = token;
    }
    
    // 添加签名
    final sign = signService.sign(
      options.method,
      options.queryParameters,
      options.data,
    );
    options.headers['sign'] = sign;
    
    handler.next(options);
  },
));

// 3. 响应拦截器 - 自动处理 401 刷新 Token
dio.interceptors.add(InterceptorsWrapper(
  onResponse: (response, handler) {
    // status=200/402: 成功
    // status=401: Token 失效 → 尝试 refresh
    // status=417: 业务错误
    if (response.data['status'] == 401) {
      // 触发 refresh token 流程
      // 如果 refresh 也失败 → 清除登录态 → 跳转登录页
    }
    handler.next(response);
  },
));
```

---

## 附录：权限标识建议对照表
| `order:info` | order/order_info | 查看订单详情 |
| `order:save` | order/order_save | 新建订单 |
| `order:pay_offline` | order/order_pay_offline | 线下付款操作 |
| `order:deliver` | order/order_deliver | 发货/取消发货 |
| `order:cancel` | order/order_cancel | 作废订单 |
| `order:stored:page` | order/order_stored_page | 查看预存订单列表 |
| `order:stored:use` | order/order_stored_finish | 预存单去使用 |
| `order:stored:swap` | order/order_stored_swap_product_list | 调换商品 |
| `order:offline:save` | order/order_offline_save | 新增线下收款 |
| `order:offline:used` | order/order_offline_used | 后台核销 |
| `customer:page` | customer/user_page | 查看客户列表 |
| `customer:info` | customer/user_info | 查看客户详情 |
| `customer:edit` | customer/user_edit | 编辑客户 |
| `customer:logs:save` | customer/logs_save | 新建授权申请 |
| `customer:logs:verify` | customer/logs_verify | 授权初审 |
| `customer:logs:recheck` | customer/logs_second_recheck | 授权二审 |
| `customer:staff:page` | customer/customer_view_user_page | 查看门店人员 |
| `product:batch:page` | product/factory_batch_page | 查看桶码批次 |
| `product:batch:create` | product/factory_batch_create_codes | 生成桶码 |
| `product:batch:quality` | product/factory_batch_quality_report | 上传质检 |
| `product:box:page` | product/box_batch_page | 查看箱码批次 |
| `product:inner:page` | product/inner_batch_page | 查看内码批次 |
| `product:codes:info` | product/codes_info | 桶码归属查询 |
