# foobar2000-Eole-dui

## 📖 项目简介

- 基于 [Ottodix/Eole](https://github.com/Ottodix/Eole-foobar-theme) 深度定制的 foobar2000 中文本地化修改版。
- 专为 **JSplitter** 插件适配（原则上也支持 32 位），优化了中文显示效果，并修复了原版在现代环境下存在的诸多兼容性问题。
- 增加网络流媒体播放 Lxbox（ 洛雪音源），附件中已包含（请自备音源脚本放入`resources`文件夹下）。

## 🖼️ 截图展示

<img width="1102" height="682" alt="image" src="https://github.com/user-attachments/assets/e05f92eb-457d-440d-befb-c23db0f5429e" />

## 🛠️ 依赖环境

运行此主题需要以下组件：
- foo_uie_jsplitter（v4.4.9版以上）、 foo_uie_eslyric、foo_ui_webview2、foo_playcount；
- 无需再安装：foo_ui_columns、foo_ui_hacks、foo_uie_panel_splitter、foo_spider_monkey_panel、foo_Shpeck。

## 🚀 安装说明

# foobar2000 配置

本仓库用于存放 foobar2000 的配置与相关组件。

## 目录结构

```text
foobar2000/
└─ profile/
   ├─ Eole/
   │  └─ DUI_Eole_x64.fth
   ├─ Lxbox/
   │  └─ main.js
   ├─ user-components-x64/
   │  ├─ foo_uie_jsplitter/
   │  ├─ foo_uie_eslyric/
   │  ├─ foo_ui_webview2/
   │  └─ foo_playcount/
   ├─ webview-ui/
   │  └─ Eole/
   │     └─ index.html
   ├─ configuration/
   ├─ theme.fth
   └─ config.sqlite
```
- 以上为便携式安装时的目录结构，标准安装时位于`%Appdata%/foobar-v2/`）。
- 以上文件就位以后： `参数选项 →显示 →默认用户界面 →导入主题`，选择`DUI_Eole_x64.fth`即可。
- Win10 没有 Segoe Fluent Icons，需手动安装。缺字体时图标会显示成方块。

## 🔧 修改说明

本项目对原版 JS 脚本进行了诸多针对性修改，主要集中在以下文件：
- 原来的可视化界面改为洛雪音源流媒体面板；
- 修复歌词界面不跟随主题设置问题；
- 优化标题栏鼠标拖放区域覆盖面；
- 修复面板滚动卡顿，优化边界计算；
- 简化和丢弃部分未使用的代码；
- 高分屏适配1.1、1.25、4/3、1.5、5/3、1.75、2.0、2.25、2.5、3.0十个档位；
- 字体调整为更利于中文显示的Microsoft YaHei UI；
- 面板属性改为中文以便自行个性化设置；
- 将原来模块化壁纸替换为全屏壁纸伪透明的样式； 
- 减少文件夹层级，配置文件同主题目录便于管理
- 增加第5模式：MilkDrop，标题栏右键菜单启动。
- 增加第6模式：视频（WebView2 面板），只认mp4 / m4v / mov / webm / ogv。
   未播放视频时界面显示为网易云热门MV
- 增加第7模式：主题设置，标题栏增加设置入口图标。
- 标题栏模式增加第四种可折叠侧边栏模式。
- 为进一步适应高清屏，png图标都已替换为字符图标。
- 标题栏、控制栏高度与侧栏宽度随缩放档位等比变化；
- 原简介面板已改为网易云艺术家介绍和歌曲评论；
- 若干死代码清理、旧代码残留与面板修复收敛等

## 🙏 致谢
- 感谢 **Ottodix** 及所有贡献者开发了如此精美的Eole主题。
- 感谢 foobar2000 社区提供 x64 环境下的 JS 宿主 API 支持。
---
*本项目仅作学习与个人定制分享，原主题版权归原作者所有。*
