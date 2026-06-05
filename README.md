# 火锅宴会菜式选择网页

这是一个可以直接部署到 GitHub Pages 的静态网页项目，用于：

- 邀请宾客填写姓名、是否参加、人数、口味偏好、忌口备注
- 选择火锅菜式
- 主人查看提交记录、菜式票数、采购清单建议
- 导出 CSV / JSON 方便采购统计

## 直接部署到 GitHub Pages

1. 新建一个 GitHub 仓库，例如 `hotpot-party`。
2. 上传本项目所有文件到仓库根目录。
3. 进入仓库 `Settings` → `Pages`。
4. Source 选择 `GitHub Actions`。
5. 推送后 GitHub Actions 会自动部署。

项目包含 `.github/workflows/pages.yml`，无需额外配置构建工具。

## 重要说明：GitHub Pages 没有数据库

GitHub Pages 只能托管静态网页，不能自己保存所有人的提交。

本项目默认是“本地演示模式”：提交数据保存在当前浏览器的 localStorage 中，适合测试页面和现场同一台设备统计。

如果你希望每位宾客在自己的手机上提交，主人能统一收到数据，请启用 Firebase Firestore。

## 启用 Firebase 云端收集

1. 打开 Firebase 控制台，创建一个项目。
2. 添加 Web App，复制 Firebase config。
3. 开启 Firestore Database。
4. 打开 `app.js`，找到：

```js
const FIREBASE_CONFIG = null;
```

替换为你的配置：

```js
const FIREBASE_CONFIG = {
  apiKey: '你的 apiKey',
  authDomain: '你的项目.firebaseapp.com',
  projectId: '你的项目ID',
  storageBucket: '你的项目.appspot.com',
  messagingSenderId: '你的 senderId',
  appId: '你的 appId'
};
```

5. Firestore 测试规则可临时设置为：

```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /hotpotPartyResponses/{name} {
      allow read, write: if true;
    }
  }
}
```

注意：公开规则只适合小型私人聚会。长期使用请改成更严格的登录或邀请码规则。

## 自定义菜式

打开 `app.js`，修改 `MENU` 数组即可增删菜式、分类、采购单位和备注。
