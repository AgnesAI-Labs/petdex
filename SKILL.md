---
name: petdex-pets
description: 用 Petdex 目录找宠物、把宠物装到本地、提交自己做的宠物；需要登录的命令说清前提、限速与栅格校验，失败时按症状定位。
---

# Petdex 宠物目录

Petdex 是一个像素宠物目录：`petdex` CLI 是目录客户端，宠物本体由 **Petdex 桌面应用**渲染（悬浮宠物、按 agent 安装钩子、自动更新都在桌面应用里）。本技能覆盖客户端能做的事，以及每件事的前提与失败模式；目录地址默认 `https://petdex.dev`，非生产部署用 `PETDEX_URL` 覆盖。

## 找宠物

```sh
npx -y petdex list              # 列出已上架的宠物
npx -y petdex install boba      # 装一只，落到 ~/.petdex/pets/boba/
npx -y petdex install boba mochi doraemon   # 一次多只，slug 冲突自动去重（boba → boba-2）
```

安装成功后告诉用户：文件在 `~/.petdex/pets/<slug>/`，要在桌面端看到它，需要打开 Petdex 桌面应用（悬浮宠物上按 `Cmd` + `,` 进入设置）选择该宠物。桌面应用的下载与钩子管理不在 CLI 范围。

## 查看单只宠物

- slug 就是目录里的短名（`boba`），显示名与作者由目录提供；
- 精灵图必须是 8x9（1536x1872）或 v2 8x11（1536x2288）栅格，或两者的等比缩放；ChatGPT 导出的宠物本来就是 v2 形状；
- 资源只从 `assets.petdex.dev` 取，出现其它主机的条目不要绕过，也不要手写路径。

## 需要登录的命令

这些命令要账号态：Clerk OAuth + PKCE、浏览器回调（`http://127.0.0.1:0/callback`）、令牌存系统钥匙串（不可用时退回 `chmod 600` 文件）。

```sh
npx -y petdex login                       # 打开浏览器完成登录
npx -y petdex whoami                      # 确认身份
npx -y petdex submit ~/.petdex/pets/boba  # 单个文件夹（根部要有 pet.json + spritesheet.webp|png）
npx -y petdex submit ~/.petdex/pets       # 父目录：批量提交每个含 pet.json 的子目录
npx -y petdex edit boba --desc "..." --sprite ./new.webp   # 改自己宠物的元信息或精灵图
npx -y petdex collection list --json      # 收藏夹（每账号最多 10 个，成员上限 24）
npx -y petdex collection create --title "Desk crew" --pets boba,mochi --cover boba
npx -y petdex collection delete <slug> --yes
npx -y petdex logout
```

前提与限制：

- 无浏览器的会话（CI、纯终端）无法完成 `login`，必须先交互式登录一次；不要声称已经替用户登录或提交。
- 提交限速 10 次 / 24 小时；`presign` 限速 20 次 / 小时。
- `--pets` 用逗号分隔 slug；`--cover` 必须是集合成员，`--cover ""` 清空封面；`--all-approved` 在超过 24 只时于 `create` 阶段失败。
- 收藏夹已有成员超限时只能改名或缩小，不能增长；空成员列表会被拒，应改为删除。

## 失败模式

| 症状 | 原因 | 处理 |
| --- | --- | --- |
| `Not signed in` | 没有令牌或会话过期 | `petdex login` |
| `presign 401` | Bearer 被拒 | `petdex logout && petdex login` |
| `presign 429` | 每小时 20 次预签名用尽 | 等窗口过去再试 |
| `register 429` | 24 小时内 10 次提交用尽 | 等 24 小时 |
| `register 400 invalid_spritesheet` | 栅格不是 8x9 / 8x11 | 按 1536x1872 或 1536x2288 重新导出 |
| `register 400 missing_field` | 目录根部缺 `pet.json` 或精灵图 | 检查目录内容后重试 |
| `R2 PUT 403` | 预签名 URL 过期（60 秒） | 重试，CLI 会重新预签名 |
| `manifest fetch 5xx` / 超时 | 网络或防火墙拦截 `petdex.dev` | 设 `HTTPS_PROXY`，或改 `PETDEX_URL` |

## 不要做的事

- 不要把 `npx` 的 `Need to install the following packages: petdex@x` 当成卡死，用 `npx -y`。
- 不要用 v1.0.0 前的命令：`init`、`up`、`down`、`toggle`、`desktop`、`update`、`doctor`、`hooks`、`select` 已被移除，运行只会得到指向桌面应用的提示。
- 不要 `npm install @crafter/petdex` 或 `petdex-cli`，发布名就是不带作用域的 `petdex`。
- 不要在 Node < 20 上运行（`npm ERR! engine Unsupported engine`）。

## 许可证

MIT，与上游 Petdex 仓库一致。
