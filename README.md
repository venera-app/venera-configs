# Venera 漫画源

自用的 [Venera](https://github.com/venera-app/venera) 漫画源集合（基于 [venera-configs](https://github.com/venera-app/venera-configs)），共 34 个源。

- 覆盖国漫 / 日漫 / 英漫 / 同人等，部分源需 WebView 登录
- 支持分类、搜索、章节阅读、追更检查
- 与官方 venera-configs 结构一致：`index.json` + 各源 `.js`

## 订阅

Venera 中打开 **漫画源 → 右上角 + → 从网络导入**，填入：

```
https://raw.githubusercontent.com/ayinos-halumot/venera-configs/main/index.json
```

国内推荐 jsDelivr：

```
https://cdn.jsdelivr.net/gh/ayinos-halumot/venera-configs@main/index.json
```

## 源列表

| 名称 | 文件 | 版本 | 备注 |
|---|---|---|---|
| 漫蛙 | `manwa.js` | 1.8.1 | 多线路自动切换；章节图 AES 解密 |
| 漫蛙吧 | `manwaba.js` | 1.3.2 | API 站；支持追更 |
| 拷贝漫画 | `copy_manga.js` | 1.4.3 | — |
| 拷贝漫画(多账号) | `copy_manga_multi_accounts.js` | 1.4.1 | 支持多账号 |
| Komiic | `komiic.js` | 1.0.3 | — |
| 包子漫画 | `baozi.js` | 1.1.7 | — |
| Picacg | `picacg.js` | 1.0.6 | — |
| nhentai | `nhentai.js` | 1.1.0 | — |
| 紳士漫畫 | `wnacg.js` | 1.0.6 | — |
| ehentai | `ehentai.js` | 1.1.8 | — |
| 禁漫天堂 | `jm.js` | 1.4.1 | — |
| MangaDex | `manga_dex.js` | 1.2.0 | — |
| 爱看漫 | `ikmmh.js` | 1.0.6 | — |
| 少年ジャンプ＋ | `shonen_jump_plus.js` | 1.1.1 | — |
| hitomi.la | `hitomi.js` | 1.1.2 | — |
| comick | `comick.js` | 1.2.0 | — |
| 优酷漫画 | `ykmh.js` | 1.0.0 | — |
| 再漫画 | `zaimanhua.js` | 1.0.2 | — |
| 漫画柜 | `manhuagui.js` | 1.2.1 | — |
| Lanraragi | `lanraragi.js` | 1.1.0 | — |
| Komga | `komga.js` | 1.0.0 | — |
| カドコミ | `comic_walker.js` | 1.0.1 | — |
| 漫画1234 | `mh1234.js` | 1.0.0 | — |
| CCC追漫台 | `ccc.js` | 1.0.1 | — |
| GoDa漫画 | `goda.js` | 1.2.1 | — |
| 18漫画 | `mh18.js` | 1.0.0 | — |
| 漫小肆 | `mxs.js` | 1.0.0 | — |
| 漫画人 | `manhuaren.js` | 1.0.0 | — |
| H-Comic | `hcomic.js` | 1.0.0 | — |
| jcomic.net | `jcomic.js` | 1.0.0 | — |
| 热辣漫画 | `hot_manga.js` | 1.0.0 | — |
| Kavita | `kavita.js` | 1.0.0 | — |
| 嗨皮漫画 | `happy.js` | 1.0.0 | — |
| MYCOMIC | `mycomic.js` | 1.1.0 | — |

## 更新机制

1. 修改对应的 `.js`；
2. 把文件里的 `version` 加一（如 `1.8.0` → `1.8.1`）；
3. **同步修改 `index.json` 里对应条目的 `version`**（不一致时 App 不会提示更新）；
4. 推送后在 App 里「检查更新」。

> jsDelivr 有缓存。需要立刻生效可访问
> `https://purge.jsdelivr.net/gh/ayinos-halumot/venera-configs@main/index.json`。

## 仓库结构

```
index.json              # 索引：name / fileName / key / version
*.js                    # 各个源脚本
_template_.js           # 新建源的模板
_venera_.js             # IDE 代码补全用
```

## 新建源

1. 下载 `_template_.js`、`_venera_.js` 到同一目录；
2. 把 `_template_.js` 改名为 `your_config_name.js` 并按注释改写；
3. 在 `index.json` 里登记该源（`name` / `fileName` / `key` / `version`）。

## 免责声明

本项目仅用于学习与技术研究，所有内容均来自第三方公开站点，仓库不存储任何漫画资源。
请自行确认所在地区的法律法规与站点服务条款，因使用产生的后果由使用者自负。

## 致谢

- [Venera](https://github.com/venera-app/venera)
- [venera-configs](https://github.com/venera-app/venera-configs)
