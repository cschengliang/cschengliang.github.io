---
title: Android 系统开发：性能与稳定性模块大纲
description: 性能模块（Performance）、稳定性模块（Stability）、通用基建（贯穿性能与稳定性）。
date: 2026-12-15
outline: deep
---

# Android 系统开发：性能与稳定性模块大纲

## 一、性能模块（Performance）

### 1. 启动性能
- 整机开机速度（Bootloader / Kernel / Init / Zygote / SystemServer / Launcher）
  - 开机动画结束与桌面可交互时间
  - 开机后首次滑动与首次启动应用流畅度
- 应用启动速度（冷启动 / 温启动 / 热启动）
  - 首帧显示时间（TTID）与完全显示时间（TTFD）

### 2. 流畅度与显示交互
- 掉帧与卡顿治理（Jank）
  - 渲染管线各阶段延迟（App 主线程 / RenderThread / GPU / SurfaceFlinger）
  - 合成路径优化（HWC Overlay 与 GPU 客户端合成）
- 高刷新率与动态刷新率适配（90 Hz / 120 Hz / VRR）
- 窗口与转场动效流畅度
- 多形态显示与窗口切换流畅度（横竖屏 / 分屏 / 小窗 / 投屏）
- 触摸与输入响应延迟

### 3. 内存管理与后台留存
- 常驻进程内存基线管控
- 进程重要性与查杀优先级（OomAdjuster / oom_score_adj）
- 内存压力与低内存查杀（PSI / lmkd）
- 内核页面回收（kswapd / Direct Reclaim）
- 内存碎片与连续内存分配（Compaction / CMA / 高阶页分配）
- 压缩交换（zram 压缩率 / 换入换出 / CPU 开销）
- 后台留存率与前台流畅度平衡

### 4. CPU 调度与异常负载
- 高 CPU 占用、异常唤醒与热点线程治理
- 关键线程调度等待与进程分组限制（cgroup / cpuset / uclamp）
- 场景加速与性能提示（PowerHint / ADPF / Launch & Scroll Boost）
- 能效调度（EAS）与多负载场景性能功耗平衡

### 5. Binder 与系统服务性能
- 同步 Binder 慢调用与跨进程调用链
- `system_server` 主线程与关键服务耗时、消息积压与锁竞争
- 高频 IPC 与异步事务堆积治理

### 6. 存储 I/O 与运行时
- 关键线程读写阻塞、fsync 延迟、后台写回与 D 状态任务
- 低存储空间性能保障
- 文件系统与长期老化治理（EROFS / F2FS / EXT4）
- ART 编译与运行时优化（Dexopt / AOT / JIT / Profile / GC）

### 7. 功耗与温控
- 待机功耗与异常唤醒治理（Wakelock / Alarm / Wakeup）
- 灭屏休眠（Suspend）与休眠恢复异常
- 后台限制与省电策略（Doze / App Standby）
- 温控降频与性能平衡（温度 / CPU & GPU 频点 / 帧时间关联）
- 亮屏与高负载场景功耗（视频 / 相机 / 游戏）
- 核心硬件子系统功耗（屏幕 / Modem / Wi-Fi / 蓝牙 / GPS）

### 8. 多媒体与相机关键链路性能
- 相机冷启、预览与拍照出图延迟
- 音视频首帧起播、播放流畅度与低延迟音频

---

## 二、稳定性模块（Stability）

### 1. 崩溃治理（Crash）
- Java Crash（JE）
- Native Crash（NE / Tombstone）
- Kernel Panic 与 Kernel Oops（KE）
- 关键 HAL / Native 守护进程反复重启（Restart Loop）

### 2. 卡死与无响应治理（ANR & Watchdog）
- SystemServer Watchdog（SWT）与死锁
- 硬件 Watchdog（HWT）
- ANR 治理（Input / Broadcast / Service / ContentProvider）
- Binder 线程池耗尽与阻塞
- 黑屏、冻屏与整机 Hang（输入 / 渲染 / 系统服务 / 内核）

### 3. 异常重启与启动故障
- 整机复位与 Framework 重启定位（Boot Reason / 进程重启记录）
- 内核崩溃、看门狗复位与异常掉电（pstore / 平台复位记录 / Ramdump）
- 启动故障（Bootloop / 卡开机动画 / 无法进入桌面）
- 异常掉电与存储数据完整性（文件系统损坏修复 / FBE 加密异常）
- 异常恢复与回滚路径（关键服务恢复 / Rescue Party / OTA 与 A/B 分区回滚）

### 4. 资源泄漏与耗尽
- Java 堆内存泄漏
- Native 堆内存泄漏
- 图形与共享内存泄漏（GraphicBuffer / DMA-BUF / Ashmem / memfd）
- 内核内存增长（Slab / Page Allocation）
- 文件描述符（FD）与线程泄漏
- Binder Proxy、Binder 事务缓冲区与 Window / Surface 泄漏
- 内存耗尽归因区分（Java OOM / Native 分配失败 / 内核 OOM Killer / lmkd 查杀）

### 5. 长稳与极限压测（Stress & Aging）
- 随机压测与自动化场景循环（Monkey / MTBF）
- 长时间运行资源趋势监控（内存 / FD / 线程）
- 软重启与开关机上电压测
- 专项模块压测（多任务 / 相机 / 音视频 / 无线连接）
- 极限边界压测（满存储 / 低内存 / 低电量 / 高低温）
- Top 三方应用兼容性与稳定性（Crash / ANR / 黑白屏）
- 核心子系统可用性与自恢复（通信 / Wi-Fi / 蓝牙 / 相机 / 音频）

---

## 三、通用基建（贯穿性能与稳定性）

### 1. 日志与现场抓取体系
- 系统日志与状态采集（Logcat / EventLog / dmesg / dumpsys / Bugreport）
- 异常现场采集（DropBox / Tombstone / ANR Traces / pstore / Ramdump）
- 性能时序采集（Perfetto / Ftrace）
- 构建符号归档与崩溃解析（Build ID / Native 与内核符号）
- 异常触发抓取、自动解析、问题聚类与趋势监控

### 2. 检测与隐患拦截工具链
- 内存安全检测（GWP-ASan / HWASan / MTE）
- 系统违规与异常探针（StrictMode / 资源泄漏探针）

### 3. 基线与版本门禁
- 测试环境与统计口径规范
- 核心 KPI 基线定义（启动 / 流畅度 / 内存 / 系统负载 / 功耗温控 / 稳定性 / 可靠性）
- 版本回归对比与验收门禁
