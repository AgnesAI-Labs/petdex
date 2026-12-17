// Agnes 社区插件：Petdex 宠物目录。
//
// 上游是一个命令行工具，真正的动作都发生在它自己的进程里：登录用 Clerk
// OAuth + PKCE 打开浏览器并把令牌写进系统钥匙串，目录浏览与安装各是一条
// 网络请求。这些都不属于插件能自行代持的账号态，而本机 AGH 宿主也没有把
// 外部 CLI 注册成工具表面的通道，因此这里把「怎么用 Petdex 找到并装好一只
// 宠物、哪些命令需要什么前提、失败怎么判断」整理成一份可执行的知识技能，
// 由宿主已有的终端工具调用上游命令，插件本身不联网、不写盘、不碰令牌。
//
// 技能里保留的清单路径（/api/manifest/v2、/api/manifest）、资源主机
// （assets.petdex.dev）、栅格尺寸与限速数字都来自上游已发布的线格式与文档。

import { readFileSync } from 'node:fs'

const SKILL_PATH = new URL('./SKILL.md', import.meta.url)

const SKILL_DESCRIPTION =
  '按 Petdex 的方式找宠物、装宠物、发布宠物：先列公开目录再安装，需要账号的命令说清登录前提、限速与栅格校验，失败时按症状定位。'

export const main = {
  inject: ['skills'],
  apply(ctx) {
    const body = readFileSync(SKILL_PATH, 'utf8')
    ctx.skills.register({
      name: 'petdex-pets',
      description: SKILL_DESCRIPTION,
      body,
    })
  },
}
