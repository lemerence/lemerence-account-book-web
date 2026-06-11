# lemerence-account-book-web

微信小程序记账前端，使用 Vue 3 + uni-app 编写。

## 页面

- 首页：本月收入、支出、结余、语音入口、最近流水
- 记一笔：收入/支出、金额、分类、日期、项目、备注
- 语音记账：文本识别入口、解析结果确认、保存流水
- 账单：流水列表与收入/支出筛选
- 统计：本月收支与分类排行
- 我的：账本设置入口

## 本地运行

```bash
npm install
npm run dev:h5
```

## 微信小程序构建

```bash
npm run dev:mp-weixin
```

生成目录通常为 `dist/dev/mp-weixin`，再用微信开发者工具打开。

## 后端地址

当前 API 基地址位于 `src/services/api.js`：

```js
const BASE_URL = 'http://localhost:8080'
```
