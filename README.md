# 失重钟楼 · 牵引 | Weightless Clocktower

一台 Mac 当大屏，两部 iPhone 当手柄。两个人扮演阿橘和薄荷，在一座重力会翻转的钟楼里送出最后一封信。

**双人实机预告 · 47 秒**

https://github.com/user-attachments/assets/5660fe49-914a-48aa-aec8-7b381ba7c06a

![钟楼之间的双人平台与围巾](docs/bridge.png)

两人可以抱起、抛出和拉回对方，也可以向相反方向跑，把围巾绷成弹弓。飞在空中的人负责转向，留在平台上的人负责收线。13 段流程中还会用到摩擦生热、手绘路线和节奏配合。手机按键随角色与场景变化。

## 开始游戏

准备一台安装了 Node.js 20 或更新版本的 Mac，以及两部手机。三台设备连入同一个可信 Wi-Fi。运行时依赖和素材随仓库提供，下载后无需安装 npm 包。

1. 在 GitHub 上选择 **Code → Download ZIP**，解压并在项目目录打开终端。也可以用下面的命令克隆项目。
2. 运行 `npm start`，保持终端窗口开启。Mac 会打开游戏页面。如果没有自动打开，请使用终端显示的本机地址。
3. 用两部手机分别扫描大屏上的两个二维码，横屏后各自点准备。手机无需安装 App。没有手机时，可在连接帮助里选择键盘模式。

```sh
git clone https://github.com/wjy1577194254-pixel/weightless-clocktower.git
cd weightless-clocktower
npm start
```

**Esc** 暂停，**H** 查看提示。退出时在终端按 **Control + C**。进度保存在 Mac 的 `~/Library/Application Support/CloudBellTether`，与同名牵引版应用共享存档。

## 连接排查

- 手机扫不到主机时，确认没有使用隔离设备的访客网络，并检查 macOS 是否允许 Node 接收局域网连接。
- 默认从 4765 端口启动。以大屏上当次生成的二维码为准。使用本地 HTTP 和 WebSocket，请勿将端口转发到公网或公开分享配对截图。
- 可选体感功能使用 phyphox。普通触屏玩法不需要安装它。

## 开发

| 命令 | 用途 |
| --- | --- |
| `npm test` | 模拟双人通关、辅助模式、失误重试、救援和读档，不写入玩家存档 |
| `npm run build` | 在 Apple Silicon Mac 上用 Swift 和 WebKit 构建本地签名的 macOS 14+ 应用，输出到 dist 目录 |

构建需要 Xcode 命令行工具。原生窗口仍调用本机 Node.js，建议将 Node 安装在 Homebrew 或官方安装包的默认位置。

从 [关卡列表](post/web/rooms.mjs)、[双人动作](post/web/game.mjs) 和 [围巾关卡](post/web/ribbon.mjs) 开始阅读。手机端入口是 [pad.js](post/web/pad.js)，局域网服务位于 [relay.cjs](post/relay.cjs)。

## 许可

原创代码采用 [MIT](LICENSE)。游戏中的配乐、图标与截图随游戏提供，未纳入代码的 MIT 授权。第三方组件保留各自的许可证。

- [Three.js 与附加模块](post/legal/three.txt)
- [Rapier 3D](post/legal/rapier.txt)
- [ws](post/lib/ws/LICENSE)
- [qrcode-terminal](post/legal/qrcode-terminal.txt) 与 [QR 编码器](post/legal/qr-mit.txt)
