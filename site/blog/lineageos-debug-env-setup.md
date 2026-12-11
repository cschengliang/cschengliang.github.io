---
title: 搭建一套方便调试的 Android 系统环境
description: 在单台 Windows 电脑上通过 WSL2（Ubuntu 24.04）、Android Emulator 与 AI Agent，完成 LineageOS 23.2（Android 16）源码下载、镜像编译与模拟器运行。
date: 2026-12-11
outline: deep
---

# 搭建一套方便调试的 Android 系统环境

## 一、背景

平时研究 Android 系统机制，光看源码往往不够，最好手头有一套完整的本地环境：

- 完整源码：能随时翻代码、追调用链，也方便动手改。
- 编译环境：改完代码能直接编出镜像或者单个系统模块。
- 运行环境：编完马上能跑起来，看效果、抓日志验证。

现在 AI 助手已经很好用了，如果环境搭得够顺手，很多繁琐的事都可以直接交给 AI 去做——读代码、改代码、编译、推送到设备、再看日志确认结果。我想搭的就是这么一套环境：人用起来省心，AI 也能从头到尾直接参与进来。

## 二、整体环境

这套环境只用一台 Windows 电脑就够了，不需要单独再折腾一台 Linux 主机：

1. WSL2（Ubuntu 24.04）：用来下载和编译整套 LineageOS 源码（基于 Android 16）。选 LineageOS 是因为它底层跟原生 AOSP 差别不大，同时自带手机、车机这些模拟器目标，以后想往真机上移植也方便。
2. Windows 下的 Android Emulator：直接用 Windows 侧的模拟器跑 WSL2 编出来的系统镜像，吃宿主机硬件加速，平时配合 ADB 调试很顺手。
3. Windows 下的 AI Agent（Antigravity、Codex 等）：装在 Windows 上刚好两头都能管——一边调 WSL2 查源码、改代码、编译，一边直接调 Windows 的模拟器和 ADB 做刷机、部署和验证。
4. 人的角色：不用自己敲一堆重复命令，主要通过 Agent 推进整个过程，在关键地方定方向、做取舍、看结果就行。

## 三、WSL 部署

编译环境直接用 WSL2 跑 Ubuntu 24.04 就行，平时用 `wsl --install -d Ubuntu-24.04` 就能装好。开始拉代码前，先对照下硬件和 WSL 配置（下面是我的实际配置和建议下限）：

- CPU：我这边 WSL 可用 20 核，核越多编得越快，建议 8 核以上。
- 内存和 Swap：编 Android 16 挺吃内存的，我是在 `C:\Users\<用户名>\.wslconfig` 里给 WSL 分了约 64G 内存和 22G Swap（`memory=64GB`、`swap=22GB`），一般至少建议 32G 内存 + 16G Swap，改完在 PowerShell 执行 `wsl --shutdown` 生效。
- 磁盘空间：拉完 `lineage-23.2` 浅克隆再编完模拟器大概占 200G 以上，宿主机至少留 300G 可用空间。代码一定要放在 WSL 自己的 Linux 目录里（比如 `~/lineage23`），别放 `/mnt/c` 下面。

环境准备好后，进入 Ubuntu 装依赖、`repo` 和 `git-lfs`，再走北外镜像拉源码：

```bash
# 1. 安装编译依赖（把 git-lfs 一起装上，避免后面编 WebView 报错）
sudo apt update
sudo apt install -y \
  git git-lfs gnupg flex bison build-essential \
  zip curl zlib1g-dev gcc-multilib g++-multilib libc6-dev-i386 \
  libncurses-dev lib32ncurses-dev x11proto-core-dev libx11-dev \
  lib32z1-dev libgl1-mesa-dev libxml2-utils xsltproc unzip fontconfig \
  python3 python-is-python3 rsync libssl-dev ccache

git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git lfs install

# 2. 安装 repo（北外镜像）
mkdir -p ~/bin
curl -L https://mirrors.bfsu.edu.cn/git/git-repo -o ~/bin/repo
chmod a+x ~/bin/repo
export PATH=~/bin:$PATH
export REPO_URL='https://mirrors.bfsu.edu.cn/git/git-repo'

# 3. 确认分支并拉取 LineageOS 23.2（浅克隆 + git-lfs）
git ls-remote --heads https://mirrors.bfsu.edu.cn/git/lineageOS/LineageOS/android.git | grep 23
mkdir lineage23 && cd lineage23
repo init -u https://mirrors.bfsu.edu.cn/git/lineageOS/LineageOS/android.git -b lineage-23.2 --git-lfs --depth=1
repo sync -cj4
```

因为 LineageOS 的 manifest 里还有不少仓库直接指向 `android.googlesource.com`，如果同步某个仓卡住，可以在当前终端临时配下宿主机代理补拉（只用环境变量，不写进全局 `git` 配置，关掉终端就失效，不会留后遗症）：

```bash
export http_proxy="http://<宿主机IP>:<端口>"
export https_proxy="http://<宿主机IP>:<端口>"
export HTTP_PROXY="$http_proxy"
export HTTPS_PROXY="$https_proxy"

# 例如单独补拉卡住的仓库
repo sync -c -j1 --fail-fast prebuilts/kernel-build-tools
```

## 四、模拟器下载

默认本机已经配好 `adb`（在系统 `PATH` 里），运行镜像只需要在 Windows 侧下载最新稳定版的 **Android Emulator**（Windows x64）：

- [Android Emulator（稳定版 37.3.10）](https://dl.google.com/android/repository/emulator-windows_x64-16970787.zip)

下载后解压到便携目录的 `sdk` 下（得到 `sdk\emulator`），同时确认 Windows 功能里已开启 **Windows 虚拟机监控程序平台（WHPX）**，后面就可以直接用来跑 WSL2 编出来的镜像了。

## 五、Agent

Agent 这块我是把 Google 的 **Antigravity** 和 **Codex** 配合着用，都直接运行在 Windows 侧。这样两边环境都能顺手接管：既可以通过 `wsl` 进 Ubuntu 查源码、改代码、跑编译，也能直接调 Windows 的模拟器和 `adb` 部署验证，人只需要在关键节点看结果、做决定。

## 六、编译模拟器镜像

源码拉完后，就可以直接在 WSL 里编译能放进 Windows 模拟器跑的系统镜像包了。

编译手机版模拟器（`x86_64`）：

```bash
cd ~/lineage23
source build/envsetup.sh
lunch lineage_sdk_phone_x86_64-bp4a-userdebug
mka emu_img_zip
```

编完后产物在 `out/target/product/emu64x/sdk-repo-linux-system-images.zip`。

如果想试车机版（AAOS），需先在 `vendor/lineage/build/target/product/lineage_sdk_car_x86_64.mk` 末尾补一行 `PRODUCT_ENFORCE_ARTIFACT_PATH_REQUIREMENTS := relaxed`，再执行编译：

```bash
cd ~/lineage23
source build/envsetup.sh
lunch lineage_sdk_car_x86_64-bp4a-userdebug
mka emu_img_zip
```

车机版产物在 `out/target/product/emulator_car64_x86_64/sdk-repo-linux-system-images.zip`。

## 七、Windows 下运行编译镜像

拿到 `sdk-repo-linux-system-images.zip` 后，直接从 WSL 复制到 Windows 的便携目录 `emu`（里面放了 `sdk\emulator` 和 `avd`）下解压即可：

- 手机版：放到 `emu\sdk\system-images\android-36.1\lineage\` 下解压，得到 `x86_64\` 目录。
- 车机版：放到 `emu\sdk\system-images\android-36.1\lineage_car\` 下解压，得到 `x86_64\` 目录，两套可以共存。

接着在 `emu\avd\lineage23_phone.avd\config.ini` 里写入 AVD 配置（车机版只需把 `image.sysdir.1` 换掉，并改成 `tag.id=android-automotive`、`1408x792`、`160dpi` 横屏）：

```ini
AvdId=lineage23_phone
avd.ini.encoding=UTF-8
avd.ini.displayname=LineageOS 23.2 Phone
image.sysdir.1=system-images\android-36.1\lineage\x86_64\
tag.id=lineage
tag.display=LineageOS
abi.type=x86_64
hw.cpu.arch=x86_64
hw.cpu.ncore=6
hw.ramSize=4096
vm.heapSize=256
disk.dataPartition.size=10G
hw.lcd.width=1080
hw.lcd.height=2400
hw.lcd.density=420
hw.initialOrientation=portrait
hw.keyboard=yes
hw.gpu.enabled=yes
hw.gpu.mode=auto
showDeviceFrame=no
skin.dynamic=yes
fastboot.forceColdBoot=yes
target=android-36.1
```

然后把下面的启动脚本保存为 `emu\run-lineage.ps1`（自动生成 `.ini` 路径，不需要手改绝对路径；如果 Windows 开了 125% 或 150% 高 DPI 缩放，`QT_QPA_PLATFORM` 那一行可以避免画面放大裁切）：

```powershell
$avd = "lineage23_phone"

$env:ANDROID_HOME = Join-Path $PSScriptRoot "sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:ANDROID_AVD_HOME = Join-Path $PSScriptRoot "avd"
$env:QT_QPA_PLATFORM = "windows:dpiawareness=0"

$avdDir = Join-Path $env:ANDROID_AVD_HOME "$avd.avd"
@(
    "avd.ini.encoding=UTF-8"
    "path=$avdDir"
    "path.rel=avd\$avd.avd"
    "target=android-36.1"
    "AvdId=$avd"
) | Set-Content -Encoding Ascii (Join-Path $env:ANDROID_AVD_HOME "$avd.ini")

& (Join-Path $env:ANDROID_HOME "emulator\emulator.exe") -avd $avd -no-snapshot
```

执行 `.\run-lineage.ps1` 就能把刚编出来的 LineageOS 23.2 拉起来，首次冷启动大概 40~50 秒。启动后用 ADB 确认状态：

```powershell
adb devices
adb shell getprop ro.lineage.version
```

日常调试还有两个实用提醒：

- 需要往 `/system_ext` 推自编系统应用或改系统文件时，启动参数加上 `-writable-system`，并在模拟器「开发者选项 → 调试」里打开「Root 身份的调试」，之后就能正常 `adb root` 和 `adb remount`。
- 改完系统设置需要重启模拟器时，直接关掉窗口再重新跑脚本，尽量少用 `adb reboot`（客机热重启偶尔会让 Windows 侧的 `gfxstream` 渲染管线错乱黑屏）。
