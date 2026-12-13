# 洛雪音源 · JSplitter 面板 v2.2.5

在 foobar2000 的 **foo_uie_jsplitter** 面板里跑洛雪音源：排行榜、搜索、歌单、播客、歌手，
看评论与艺人介绍，把直链下载到本地、写标签、嵌封面再交给 fb2k 播放。
平台：**QQ 音乐 / 网易云 / 酷我 / 酷狗 / 咪咕**。断网也能重播，标签、封面、歌词都在文件里。

## 安装

1. 整个 `Lxbox` 目录放到 `<profile>\Lxbox\`；也可把 `main.js` 与 `JavaScript\` 里的模块平铺放进 `foo_uie_jsplitter\net\`。
2. 面板右键 → Configure → Script → 选 `main.js` → Apply。
3. 要键盘操作，在 Configure 里勾 **Grab focus**。

`cache` / `mp3` / `flac` 固定落在 `<profile>\Lxbox\` 下，与装在哪无关。升级直接覆盖目录再点一次 Apply。
`online\install.json`、`nowplaying\` 等是运行时生成的，不随包。

## 操作

| 操作 | 结果 |
| --- | --- |
| 双击曲目 / 行尾「播放」 | 播放（取链 → 缓存 → 写标签 → 播放） |
| 行尾「队列」 | 只加入「洛雪音源」列表，不切歌 |
| 行首方框 · Shift | 勾选 / 连选；勾选后右键可批量下载到缓存 |
| 右键曲目 | 播放 / 加入列表 / 下载到缓存（嵌入标签）/ 输入关键词 / 刷新 / 设置 |

键盘：`↑↓` 选择、`PgUp/PgDn` 翻页、`Enter / 空格` 播放、`/` 搜索、`F3` 评论、`F4` 艺人介绍、
`F5` 重载音源、`Esc` 关闭浮层。中文请右键「输入关键词（中文输入法）…」——SMP 没有 IME 控件，画不出候选框。

## 界面缩放

设置 → 界面缩放，与 Eole 主题同一套选项：自动 / 100% / 125% / 150% / 175% / 200%。

自动按系统 DPI（对话字体、滚动条宽、小图标尺寸）就近取这五档，上限 200%；手动选择即固定该档，不再有 110%、130% 这类细分档。

## 音源脚本

```
<profile>\Lxbox\
├─ main.js            面板入口（留在根目录）
├─ JavaScript\        模块：crypto / lx / providers / tagwriter / apple-tags
├─ tools\             logo.svg、lx_tag.ps1
├─ resources\         音源脚本放这里（随包为空）
└─ cache\ mp3\ flac\  运行后生成
```
查找顺序：`lx.scriptDir` → `Lxbox\resources`（默认）→ `Lxbox\sources` / `Lxbox\`；有 `音源列表.json`
按清单加载，否则自动扫 `*.js`。**仓库不带音源脚本**，放好后重载面板，或走设置 → 维护 → 导入音源…。

固定脚本：顶栏「音源 ▾」选脚本名（写进 `lx.script.<平台>`），它排在最前，取不到时其余脚本顶上。

## 常见问题

- **没有可用的音源脚本**：`resources\` 里没有 `.js`，放进去重载面板。
- **没有脚本声明支持该平台**：`lx.moduleDir` / `lx.scriptDir` 还指着旧目录，删掉这两个属性。
- **改了 main.js 界面没变**：JSplitter 缓存脚本，Configure 里点 Apply 或重开面板。
- **搜索框打不进字**：Configure 勾 **Grab focus**；中文用右键输入或粘贴。
- **左栏 / 右栏不见了**：左栏点箭头展开（`lx.sideCollapsed=0`）；右栏面板窄于 700px 自动隐藏（`lx.rightCollapsed`）。
- **卡在「正在缓存」**：下载慢或失败，会回退成直接播直链；彻底不缓存就把播放方式改成流播。
- **缓存乱了**：设置 → 维护 → 清空缓存，只删音频与 `index.json`，评论 / 资料 / 封面保留。
