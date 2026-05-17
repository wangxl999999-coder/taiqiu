# 自助台球微信小程序

无人值守的自助台球厅微信小程序，支持实时查看空闲球桌、在线预约下单、自助核销、自动计时计费等功能。

## 功能特性

### 用户端功能
- ✅ 微信一键登录
- ✅ 地图找店，查看附近门店
- ✅ 实时查看空闲球桌
- ✅ 在线选择时段预约下单
- ✅ 扫码核销订单，自动开启灯光和空调
- ✅ 系统自动倒计时，超时提醒
- ✅ 余额充值和支付
- ✅ 结束订单自动结算，押金退还
- ✅ 订单管理（取消、退款申请）
- ✅ 消费记录和余额明细

### 业务流程
1. 用户选择门店和球桌
2. 选择预约时长，下单支付
3. 到店后扫码核销，系统自动开灯开空调
4. 系统开始计时，实时显示剩余时间
5. 用户点击结束订单，系统自动结算费用
6. 多退少补，押金自动退还余额

## 项目结构

```
taiqiu/
├── backend/                 # 后端服务
│   ├── models/             # 数据模型
│   │   ├── User.js         # 用户模型
│   │   ├── Store.js        # 门店模型
│   │   ├── Table.js        # 球桌模型
│   │   ├── Order.js        # 订单模型
│   │   └── BalanceRecord.js # 余额记录模型
│   ├── routes/             # API路由
│   │   ├── users.js        # 用户接口
│   │   ├── stores.js       # 门店接口
│   │   ├── tables.js       # 球桌接口
│   │   ├── orders.js       # 订单接口
│   │   └── balance.js      # 余额接口
│   ├── middleware/         # 中间件
│   │   └── auth.js         # 认证中间件
│   ├── server.js           # 服务入口
│   ├── init-data.js        # 初始化数据脚本
│   ├── package.json        # 依赖配置
│   └── .env                # 环境变量
└── miniprogram/            # 微信小程序前端
    ├── pages/              # 页面
    │   ├── index/          # 首页
    │   ├── store/          # 门店详情
    │   ├── table/          # 球桌详情
    │   ├── order/          # 订单列表
    │   ├── order-detail/   # 订单详情
    │   ├── my/             # 个人中心
    │   ├── balance/        # 余额充值
    │   ├── records/        # 消费记录
    │   └── map/            # 地图找店
    ├── app.js              # 小程序入口
    ├── app.json            # 小程序配置
    ├── app.wxss            # 全局样式
    └── sitemap.json        # 站点地图
```

## 技术栈

### 后端
- Node.js + Express - Web框架
- MongoDB + Mongoose - 数据库
- JWT - 用户认证
- CORS - 跨域支持

### 前端
- 微信小程序原生开发
- WXML + WXSS + JavaScript

## 快速开始

### 前置要求
- Node.js >= 14.0.0
- MongoDB >= 4.0
- 微信开发者工具

### 后端部署

1. 进入后端目录
```bash
cd backend
```

2. 安装依赖
```bash
npm install
```

3. 配置环境变量
复制 `.env` 文件并配置：
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/taiqiu
JWT_SECRET=your-secret-key-here
WX_APPID=your-wx-appid
WX_SECRET=your-wx-secret
```

4. 初始化测试数据
```bash
npm run init
```

5. 启动服务
```bash
npm run dev  # 开发模式
npm start    # 生产模式
```

### 前端部署

1. 使用微信开发者工具打开 `miniprogram` 目录

2. 配置小程序 AppID

3. 修改 `app.js` 中的 API 地址为你的后端地址

4. 点击编译运行

## API接口文档

### 用户相关
- `POST /api/users/login` - 微信登录
- `GET /api/users/info` - 获取用户信息
- `PUT /api/users/profile` - 更新用户资料

### 门店相关
- `GET /api/stores` - 获取门店列表
- `GET /api/stores/:id` - 获取门店详情

### 球桌相关
- `GET /api/tables` - 获取球桌列表
- `GET /api/tables/:id/status` - 获取球桌状态

### 订单相关
- `POST /api/orders` - 创建订单
- `GET /api/orders` - 获取订单列表
- `GET /api/orders/:id` - 获取订单详情
- `POST /api/orders/:id/checkin` - 核销订单
- `POST /api/orders/:id/end` - 结束订单
- `POST /api/orders/:id/cancel` - 取消订单
- `POST /api/orders/:id/refund` - 申请退款

### 余额相关
- `POST /api/balance/recharge` - 余额充值
- `GET /api/balance/records` - 获取余额记录

## 硬件对接说明

本系统支持与智能硬件对接，实现自助控制：

1. **灯光控制**：核销订单后通过设备ID调用智能开关API开启球桌灯光
2. **空调控制**：同时开启对应区域的空调设备
3. **状态同步**：设备状态实时同步到系统

硬件对接需要在 `orders.js` 中的 `checkin` 接口添加相应的设备控制代码。

## 注意事项

1. 微信支付功能需要单独配置商户号和支付证书
2. 硬件对接需要根据实际设备API进行适配
3. 生产环境建议使用HTTPS协议
4. 建议添加定时任务处理超时订单自动结算

## License

MIT
