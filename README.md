# 窗玻璃 · Glassfall

DeepSeek Harness 的窗景插件。在 Web 和桌面窗口里显示飘雪、樱花、雨滴、秋叶、萤火、流星或蒲公英。雪、花瓣、雨和落叶会在底部堆积，堆满后由小人清扫。浮层不拦截点击。

默认关闭。打开后在 **设置 → 窗玻璃** 里调节。

## 功能

- 七种窗景：飘雪、樱花、雨滴、秋叶、萤火、流星、蒲公英
- 雪、樱花、雨、落叶可在窗口底部堆积
- 堆积完成后，清扫小人从一侧走到另一侧并清掉堆积
- 清扫小人可随机，也可指定形象；选「不出现」时堆积会自行消退
- 密度、速度、不透明度、是否堆积、清扫间隔都可调

## 环境

- Node.js 22+
- pnpm
- DeepSeek Harness `0.3.0-rc.5`，或满足 `^0.3.0-rc.5` 的版本

## 安装

从源码安装到 Web：

```sh
git clone https://github.com/<owner>/dsh-glassfall.git
cd dsh-glassfall
pnpm install
pnpm build
dsh plugin --profile web add .
dsh web
```

桌面端把 `--profile web` 换成实际 profile，常见名称是 `desktop`。Web 和桌面是分开的 profile，需要分别安装。

改过源码后重新执行 `pnpm build`。如果页面没有自动加载新版本，重启 DSH。

卸载：

```sh
dsh plugin --profile web remove dsh-glassfall
```

## 设置

设置保存在浏览器 `localStorage` 的 `dsh-glassfall.settings`。

| 项 | 默认 | 范围 |
| --- | --- | --- |
| 窗景 | 关闭 | 关闭、飘雪、樱花、雨滴、秋叶、萤火、流星、蒲公英 |
| 密度 | 1 | 0.1–3 |
| 速度 | 1 | 0.1–3 |
| 不透明度 | 0.55 | 0–1 |
| 底部堆积 | 开 | 仅雪、樱花、雨、落叶 |
| 清扫间隔 | 10 分钟 | 1–60 |
| 清扫小人 | 随机 | 随机、固定形象，或不出现 |

## 开发

```sh
pnpm install
pnpm test
pnpm build
```

`pnpm build` 会生成 `lib/client.js`。插件页面加载的是这份构建结果。

## 许可

[MIT](LICENSE)
