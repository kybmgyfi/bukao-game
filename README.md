# 全力冲刺DSE

一个把 **DSE 温习** 变成 **横版闯关小游戏** 的离线网页应用 / Android APK：跳起来顶砖块，砖块里全是考题；答对得分、答错扣学分，最后单挑「期末 Boss」。

- 🌐 **在线玩（iOS / 电脑 / 任何浏览器）**：<https://kybmgyfi.github.io/bukao-game/>
- 📱 **下载 Android APK**：见 [Releases](../../releases/latest)（`QuanLiChongCi-DSE-vX.Y.apk`）
- 🎮 也支持 iOS「添加到主屏幕」当 PWA 离线游玩

## 功能

- **玩法**：闯关（打 Boss）／无限循环；答对顶掉砖块，答错扣 1 点学分（3 点清零）
- **四种题型**：单选、判断、多选、填空；开启「只做选择题」后，填空题会自动转成 4 选 1
- **题库**：约 **1544 道**，覆盖 中文 / 英文 / 數學 / 公民 / 西史 / ICT / 生物 / 美术史
  - 每题都有解析；支持按科目、按「课本 / DSE 练习 / 全部题型」筛选
  - 含 DSE ICT 的 SQL、Excel、Python 专题
- **导入自己的题**：PDF / 拍照 OCR / 粘贴文字 → 自动生成题目（支持中英繁体 OCR，完全离线）
- **皮肤**：角色、背景、特效皮肤；全部可用学分兑换（价格见游戏内商店）
- **每日打卡**：连续打卡奖励学分，连续 7 天额外奖励
- **设置**：画质（自动/低/中/高）、帧率上限（自动/30/60/120/144/165）
- **语言**：简体中文 / 繁體中文 / English（界面）
- **离线**：PWA 缓存全部资源，断网也能玩
- **小计算器**：数学题自动弹出，结果可显示分数（如 1/2+1/3 → 5/6）
- **DSE 倒数**：首次打开填写出生年月，自动推算 DSE 年份与剩余天数

## 下载与安装

### Android
到 [Releases](../../releases/latest) 页面下载最新的 `QuanLiChongCi-DSE-vX.Y.apk`，点开安装即可（需要允许「安装未知来源应用」）。升级时直接覆盖安装，存档不会丢。

直链（最新版）：<https://github.com/kybmgyfi/bukao-game/releases/latest>

### iOS / 电脑
直接打开 <https://kybmgyfi.github.io/bukao-game/>；iOS 可在 Safari 分享菜单选「添加到主屏幕」。

## 题库来源

- 基础题库、DSE 练习（自拟，非真题）由作者整理编写
- 课件题库由作者的上课笔记 / 工作纸 / 试卷整理而来，并经人工校对
- **不是官方 DSE 真题**（真題有版权；拿到真题请自行使用）

## 技术

纯前端：HTML + CSS + JavaScript（Canvas 2D）。依赖都打包在仓库里：pdf.js（PDF 解析）、tesseract.js（离线 OCR）、OpenCC（简繁转换）。
Android 端是一个 WebView 壳，直接用 `javac` + `dx` + `aapt` 构建（不需要 Gradle）。

### 本地预览
```bash
cd assets  # 或直接打开仓库根目录
python3 -m http.server 8000
```

## 作者

- 原作者：**kybmgyfi**
- 仓库：<https://github.com/kybmgyfi/bukao-game>

## 许可

仅供个人学习与温习使用。
