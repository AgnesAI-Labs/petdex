# petdex

Agnes 社区插件版 Petdex 目录知识：在会话里按上游 CLI 的方式找宠物、装宠物、发布宠物，并说清每件事的前提与失败模式。

## 提供的表面

- 技能：`petdex-pets`（列表、安装、提交、编辑、收藏夹的确切命令，登录前提，限速与栅格校验，失败症状对照）

## 配置

- 目录地址默认 `https://petdex.dev`，非生产部署用环境变量 `PETDEX_URL` 覆盖；`CLERK_ISSUER` 与 `CLERK_OAUTH_CLIENT_ID` 需成对设置。
- 资源只从 `https://assets.petdex.dev` 取。

## 边界

技能只描述上游 CLI 的公开行为，由宿主已有的终端工具执行命令。登录、提交、编辑与收藏夹依赖 Clerk OAuth + PKCE、浏览器回调与系统钥匙串，插件不代持令牌，也不伪造这些动作。

## 许可

MIT，与上游 Petdex 仓库一致。
