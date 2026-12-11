# 努昂诺塔 · 网页桌宠

从 A、B、C 的作品区打开「努昂诺塔 · 网页桌宠」即可进入独立展示页。作品使用现有的 `kind` 分类字段，归入「创意编程 / Creative coding」。三个入口都支持整卡点击和键盘 Enter。

## 本轮展示页

- 独立页先显示角色静帧，封面解码后在可见舞台的空闲时段启动 3D。支持 Paint Timing 的浏览器还会等待首次内容绘制。不支持空闲回调的浏览器使用绘制后的定时回调。WebGL 初始化失败时保留封面，并提供重试按钮。
- 指针偏移按舞台宽度归一，头部先于身体看向指针。舞台按投影尺度为月牙、长片和光带留出边距，光晕轻随位移。操作条在画布下方独占一行。390 px 宽时动作用单独一排，语言、动作、省电和仓库链接的触控区域均至少 44 × 44 px。
- 中英说明随页面语言切换。小图直接采样 `motion.chain.bend.value[0]` 和 `[5]`，纵轴单位是度，横轴是过去四秒的仿真时间。画布以最多约 30 Hz 采样，记录拖动和释放后的回摆，收稳时保留轨迹。打开“减少动态效果”后停止记录和滚动。
- 「两种画法」使用原始 73 格图集前三行各一帧的小样，以及同一套 47 骨模型的静帧。页面底部保留模型、贴图与动作的出处说明，GitHub 链接在新标签页打开。依据为源工程 README、docs/model-and-motion.md 以及 src/AppendageDynamics.cs。

## 预览与嵌入

从仓库根目录执行下列命令，访问 `http://127.0.0.1:4178/`，加 `?lang=en` 可预览英文。

```powershell
python -m http.server 4178 --bind 127.0.0.1 --directory prototypes/pet
```

宿主页面提供有高度的容器。默认的 `idle` 在舞台可见时安排空闲加载，`interaction` 等到首次点按、拖动、键盘动作或宿主主动激活时加载。旧参数 `defer: true` 仍等效于 `load: 'interaction'`。

```js
import { mountPet } from './pet/pet.js';

const pet = mountPet(document.querySelector('#moon-pet'), {
  load: 'interaction',
  fps: 60
});
```

宿主可调用 `pet.play('happy' | 'turn' | 'orbit')`、`pet.activate()` 和 `pet.setFPS(30)`。支持省电选项、视口外暂停、页面隐藏恢复。移除容器时调用 `pet.destroy()`。嵌入依赖 pet.js、motion.js、dynamics.js、model.js、runtime/、rig.gz 和 albedo.webp，保持这些文件的相对目录。

## 首屏体积

以下为同一 Vite 生产构建方式下的响应体字节数。HTML、JS、CSS 按 Node 默认 gzip，WebP 按实际文件大小。浏览器可能提前取回附近的懒加载图片，因此将原版图集小样完整计入首屏。

| 首屏内容 | 改动前 B | 本轮 B |
| --- | ---: | ---: |
| HTML | 905 | 1,647 |
| 入口 JS（含图表） | 5,351 | 7,771 |
| CSS | 1,770 | 2,275 |
| 角色静帧 | 39,094 | 39,094 |
| 原版图集小样 | 0 | 8,052 |
| **合计** | **47,120** | **58,839** |

首屏增加 **11,719 B（11.44 KiB）**。首次绘制后，场景模块、模型解码模块、骨架和模型贴图另取 396,725 B。完整页面运行资源为 455,564 B。截图、录像和工具均留在源目录，构建产物另外附带项目和 Three.js 的许可文本。

## 验收与自评

在仓库根目录依次运行。生产构建的入口是 `dist/pet/`，三个作品区与它同级。

```powershell
node scripts/shoot.mjs pet "#/"
node scripts/shoot.mjs a "#/work"
node scripts/shoot.mjs b "#/work"
node scripts/shoot.mjs c "#/work"
node scripts/check.mjs
node prototypes/pet/tools/showcase.mjs
node prototypes/pet/tools/check.mjs
```

- 四条截图命令均退出 0，仓库检查输出 `all checks passed`。生产构建测试对每个原型检查了一张真实链接、三张不可点击的占位卡，实际按 Enter 进入桌宠，四项实时资源均在首次内容绘制之后开始请求。HTTP、pageerror 和 console error 均为零。
- 浏览器测试还覆盖悬停转头、触摸拖动、嵌入模式的首次激活、30 fps、语言偏好、四角边界、暂停恢复与销毁。拖动反向时，两条曲线可同时处于零线两侧。松手后仍记录余摆，收稳后和减少动态效果下都验证了图表像素保持不动。
- `shots/desktop-home-zh.png` 与 `shots/mobile-home-zh.png` 为首屏。额外的 `shots/desktop-drag-trace-zh.png` 截于按键仍按下且反向拖动时，`shots/mobile-project-zh.png` 展示触摸松手后的保留曲线、两种画法和出处。两张补图使用浏览器输入事件与固定步长，记录生产页面的真实动力学。
- **自评**：桌面可同时看到动作和角度，手机阅读能保留刚才的实验结果。第一轮发现 A 卡的图片裁掉了光带，第二轮改成完整取景，并增加时间轴与记录状态。页面已在 Edge 桌面和 390 × 844 触摸模拟下验证，实体 iOS Safari 仍待实测。
- **发布交接**：当前本地 `.git/info/exclude` 排除了整个 `prototypes/pet/`。使用 Git 部署时需要显式收录展示页源码、运行资源与许可文本。大型 `out/` 验收录像无需随站分发。

## 与 Windows 版的移植对照

动作以源工程 docs/model-and-motion.md 的 v0.5、v0.5.1、v0.6 为准。源归档只有网格、贴图和骨骼，动作曲线来自桌宠源码。网页读取桌面版已从 DAE 转出的 rig，省去通用模型加载器和运行时格式转换。

| 网页行为 | C# 对照 | 网页实现与差异 |
| --- | --- | --- |
| 悬浮、头和耳部呼吸 | MoonRig.Animate | Z 轴起伏沿用 sin(1.6t) × 0.018。各骨在绑定姿态的模型坐标轴上旋转，左右耳镜像打开 |
| 看向指针、回正 | Program.Tick 的 Follow 分支、MoonRig.Animate 的 cursor 和 heading | 沿用水平偏移夹限与身体指数跟随。网页把头部跟随系数从 0.7 提高到 5，头部响应快于躯干。指针离开画布后回正 |
| 拖动、松手 | Program.OnDown、OnMove、OnUp、Tick | Pointer Events 统一鼠标和触摸，4 CSS px 动作阈值，水平位移差分后按 dt × 8 平滑速度。纵向输入移动角色，源版惯性驱动取水平速度 |
| 翼片与后光带 | AppendageDynamics.Update、Advance → dynamics.js；MoonRig.Animate → Motion.pose、makeRibbon | 原参数移植。速度和加速度合成风力，按当前朝向分解弯曲、纵深，转向角速度驱动扭转。六段从末向根积分，每个子步 ≤ 8 ms，阻尼比 0.64。EarC 三节、BowA 六节使用对应的跟随权重 |
| 光带收束 | MoonRig.Animate 的 ribbonSections | 只在 CPU 更新两条光带共 186 个顶点；按 UV 横截面计算中心，先收横向 65%、后伸 52%，再叠加波形与惯性偏移。根部偏移权重为零，原有截面宽度保留 |
| 点击鞠躬、短暂张耳 | Program.Interact、MoonRig.Animate 的 happy | 3 秒分段缓动，低头、张耳和轻微抬升同步。Enter 或空格也可触发 |
| 侧目与轻旋 | MoonRig.Animate 的 turn、orbit、turnLead、flourish，Program.Tick 的动作时长 | 侧目 4 秒，头先动，身体回看。轻旋 5 秒，先反向蓄力 10°，经 65°、235°、350° 到一周，伴随抬升、倾斜和附件回稳 |
| 月环和星点 | MoonRig.Trail、Spark、Animate；早期 MoonAura.OnRender | 两条反向运行的渐宽弧、九颗脉冲四芒星保留。网页近似绘制月环微光，星点省去独立径向晕光。MoonMesh.Animate 属于旧版平面网格，当前角色使用 MoonRig 的立体蒙皮 |
| 省电与减少动态 | Program.Render 的帧率门限；网页媒体查询 | 60 / 30 fps 可切换。减少动态模式锁定所有姿态和星光相位，仅留缓慢悬浮，拖动仍可重新放置角色 |

身体和月牙使用 GPU 蒙皮与 Lambert 光照。象牙色月牙、亮紫色身体和不透明轮廓保留；原版的外扩辉光壳、发光颜色微颤和 WPF 材质合成未逐像素移植。光带的乳白中心和蓝紫边缘针对浅色背景调整。手机已在 Edge 触摸模拟中验证，实体 iOS Safari 尚未测量。

## 前一轮动作录像

`out/drag-demo.mp4`、`out/motion.json` 和 `out/frames/` 保存初版的 372 帧轨迹与成片。旧录像使用当时的相机比例与舞台布局。本轮的展示页验收以 `shots/` 和上面的浏览器检查为准。需要为当前版本生成一套新的录像基准时，先运行 `node prototypes/pet/tools/record.mjs video`，再运行 `node prototypes/pet/tools/record.mjs verify`。

| 验收点 | 帧与观测 |
| --- | --- |
| 根部先响应 | 第 17 帧根段弯曲 4.41°，第六段约 0° |
| 连续反向 | 第 42 帧根段 −3.30°、第三段 +5.99°、末段 +6.26°；第二次反向后第 70 帧根段 +1.76°、末段 −12.63° |
| 松手后余摆 | 第 105 帧后水平位置保持 +60 px，第 108 帧末段仍有 +9.13° 弯曲；第 125 帧越过中位到 −5.27° |
| 收稳与轻旋 | 第 165 帧末段弯曲约 −0.01°。第 237 帧身体朝向 125.52°、末段扭转 −9.46°；第 371 帧扭转约 −0.03°，只剩待机动作 |

模型与贴图版权归原作者所有，来自 [The Spriters Resource 公开归档](https://models.spriters-resource.com/pc_computer/genshinimpact/asset/512863/)。公开归档保留原权利条款。桌宠程序移植自 LunariaFlora 的 MIT 代码，见 LICENSE。Three.js 许可见 runtime/THREE-LICENSE.txt。
