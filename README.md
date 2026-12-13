# foobar2000-Eole-dui

## 📖 项目简介

- 基于 [Ottodix/Eole](https://github.com/Ottodix/Eole-foobar-theme) 深度定制的 foobar2000 中文本地化修改版，x64与 x86均可用。
- 专为 **JSplitter** 插件适配（x64 / x86 各用对应位数的构建），优化了中文显示效果，并修复了原版在现代环境下存在的诸多兼容性问题。
- Eole 是一款极其优雅、高度可定制的 foobar2000 主题。原版主要基于 32 位环境和旧版 WSH Panel Mod、foo_ui_columns、foo_spider_monkey_panel 构建。
- 随着JSplitter的普及，原版主题在部分 API 调用上出现了不兼容现象。本项目在原版基础上进行了针对性的重构与汉化，原则上32位和64位的JSplitter都能运行。
- 增加网络流媒体播放 Lxbox（ 洛雪音源），附件中已包含（请自备音源脚本放入`resources`文件夹下）。

## 🖼️ 截图展示

<img width="1000" height="680" alt="预览动图" src="https://github.com/user-attachments/assets/9e1ef89e-ad3d-4dec-9d54-f8697df60b8d" />

## 🛠️ 依赖环境

运行此主题需要以下组件：
- foo_uie_jsplitter、 foo_uie_eslyric、foo_ui_webview2、foo_playcount；
- 组件目录：64 位为 `profile\user-components-x64\`，32 位为 `profile\user-components\`。
- 无需再安装：foo_ui_columns、foo_ui_hacks、foo_uie_panel_splitter、foo_spider_monkey_panel、foo_Shpeck。

## 🚀 安装说明

### 方式一：安装包（推荐）

- 现在你的电脑上安装好 foobar2000。
- 运行 `Eole&Lxbox_setup.exe`。
- 安装程序自动定位 foobar2000目录，按需勾选组件及配置，一键写入 `profile/`，无需手动覆盖文件夹。
- 视频模式（第6模式）由 `foo_ui_webview2` 的 WebView2 面板承担：
   首次使用到 `首选项 → Display → Webview2 UI` 里把模板选为 `video`，重启 foobar2000 生效。
- `profile/webview-ui/video/index.html`：视频播放本体；没在播视频时整页让位给上面的 `Lyrics` 面板，
   面板自身不再画歌词页。首帧壁纸优先取 mp4 内嵌海报，取不到再跳黑场截帧。

### 方式二：手动覆盖

- 确保你已经安装了上述依赖组件。
- 将仓库中的 `Eole`、`Lxbox` 文件夹完整覆盖到你的配置目录下（通常是 `profile/` 文件夹，标准安装时位于`%Appdata%/foobar-v2/`）。
- 组件文件夹按宿主位数落位：64 位 → `profile/user-components-x64/`，32 位 → `profile/user-components/`。
- 把仓库里的 `assets/webview-ui` 文件夹整个复制到 `profile/` 并改名成 `webview-ui`（最终是 `profile/webview-ui/video/index.html`）。
- 把 `assets/payload/theme.fth` 复制到 `profile/`，`assets/payload/DUI_Eole_x64.fth/DUI_Eole_x86.fth` 复制到 `themes/`（前者就是当前布局）。
- 模板页面在 `profile/webview-ui/video/index.html`，首次使用到 `首选项 → Display → Webview2 UI` 把模板选为 `video`，重启生效。
- 如果默认字体偏小，按住 `Ctrl + 鼠标滚轮` 进行全局缩放（ `shift+ 鼠标滚轮` 实时调整文字行间距）。
- eole-settings、configuration、yttm为我个人的设置配置文件，可以直接覆盖使用。
- 手动方式不经过安装包组件，`Segoe Fluent Icons.ttf`字体得自己装，缺字时图标会显示成方块。

## 🔤 字体及图标

Eole与Lxbox的部分图标靠字形字体绘制，释放到 `C:\Windows\Fonts`，因此安装程序需可能会弹一次 UAC
- 勾选后安装程序会先查系统里是否已装（注册表值或 `C:\Windows\Fonts` 里的常见文件名），已安装就会跳过。
- 安装时同时写 `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts` 并调用 `AddFontResource`。
- 卸载不删除字体：字体文件和注册值都会保留，重装或继续用主题都不受影响。要彻底清掉请手动删除。
- Win10 没有 Segoe Fluent Icons，建议勾选 `fontsfluent`；Win11 自带，勾选也会被自动跳过。
- 跳过勾选后图标显示成方块的话，手动补装到 `C:\Windows\Fonts`或%`Appdata%\\Fonts`。

## 🔧 修改说明

本项目对原版 JS 脚本进行了诸多针对性修改，主要集中在以下文件：

- 原来的可视化界面改为洛雪音源流媒体面板；
- 修复歌词界面不跟随主题设置问题；
- 优化标题栏鼠标拖放区域覆盖面；
- 修复面板滚动卡顿，优化边界计算；
- 简化和丢弃部分未使用的代码；
- 增加高分屏适配：设置面板「窗口与字体 → 界面缩放→自动」；
- 字体调整为更利于中文显示的Microsoft YaHei UI；
- 面板属性改为中文以便自行个性化设置；
- 将原来模块化壁纸替换为全屏壁纸伪透明的样式； 
- 减少文件夹层级，配置文件同主题目录便于管理
- 增加第5模式：MilkDrop，标题栏右键菜单启动。
- 增加第6模式：视频（WebView2 面板），只认mp4 / m4v / mov / webm / ogv。
- 增加第7模式：主题设置，标题栏增加设置入口图标。
- 在线更新：设置面板「检查更新」将覆盖旧文件。
- 标题栏模式增加第四种可折叠侧边栏模式。
- 为进一步适应高清屏，png图标都已替换为字符图标。
- 标题栏、控制栏高度与侧栏宽度随缩放档位等比变化，控制栏图标垂直居中；
- Biography（简介）面板接入同一套缩放系数，字号、行距、封面边距同步放大；
- 若干死代码清理、旧代码残留与面板修复收敛等

## 🙏 致谢
- 感谢 **Ottodix** 及所有贡献者开发了如此精美的Eole主题。
- 感谢 foobar2000 社区提供 x64 环境下的 JS 宿主 API 支持。
---
*本项目仅作学习与个人定制分享，原主题版权归原作者所有。*
