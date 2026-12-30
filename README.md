# 共享白板 · DSH Whiteboard

在 DeepSeek Harness 的会话里，点击输入框下方的 **白板**，就可以和 Agent 在同一块画布上画图、做标记、分步推导。每个会话有自己的白板。

## 快速安装

桌面端打开 **插件 → 添加插件 → 安装第三方插件**，在「包名或地址」里填入下面任意一种来源，点击 **安装**。如果出现 **立即启用**，点它。也可以在 **插件 → 我的 → 共享白板** 里点 **启用插件**。按提示重启即可。安装一次后，同一个 DSH 配置下的会话都能用。

| 安装来源 | 「包名或地址」填什么 |
| --- | --- |
| **换电脑，推荐用安装包** | 把 `local-dsh-whiteboard-1.1.0.tgz` 拷到新电脑的固定目录，粘贴这个文件的完整路径，无需解压或登录 GitHub。Mac 可在访达选中文件，按 `⌥⌘C` 复制路径。 |
| **从 GitHub 获取仓库版本** | `git+https://github.com/charlescui/dsh-whiteboard.git`。私有仓库要求新电脑的 Git 已有读取权限。只会安装已推送的代码。 |
| **已下载源码** | 如果 Git 认证不方便，可登录有权限的 GitHub 账号，在[仓库](https://github.com/charlescui/dsh-whiteboard)选择 **Code → Download ZIP**。解压到固定目录，填入同时包含 `package.json` 和 `client.js` 的文件夹完整路径。目录安装会建立链接，请保留原目录。 |

插件已经包含构建好的 `client.js`。普通安装无需执行 npm 命令，也无需配置百炼密钥。包名 `@local/dsh-whiteboard` 供 DSH 识别，请使用上表中的来源安装。不要把 GitHub 令牌写进安装地址。

### 新会话第一次使用

1. 点 **新建会话**。如果停留在欢迎页，先发一条消息，例如「请调用 whiteboard 工具，在白板上画出水循环，标出蒸发、凝结和降水。」
2. 进入对话后，点输入框下方的 **白板**。不用输入斜杠命令，也可以发普通消息后直接点进去自己画。
3. 按 `Esc` 回到聊天。再次进入同一会话可以继续画。白板文件留在原 Host 上，安装包不含历史会话、画布或密钥。

**看不到按钮时**，确认已经进入会话，使用的是桌面端或 Web 端的所有者账号，并检查当前配置下的「共享白板」是否已启用。桌面端与独立 Web 服务的插件需要分别安装。若按钮显示「重试」，点击重新连接。只有旧版大卡片时，请检查安装来源和版本。

## 能力概览

- **白板入口**与轮次、Token 用量并排。数字表示元素总数，窄屏会隐藏数字。悬停或用键盘聚焦可查看标题、同步状态与缩略图，预览最多展示末尾 80 个元素。白板收起时收到 Agent 更新会出现蓝点，打开后清除。
- **可视化编辑器**：选择、平移、文字、便签、矩形、椭圆、菱形、箭头、直线、自由画笔、橡皮擦；支持拖动、八向缩放手柄、多选/框选、双击编辑文字、撤销/重做、清空、缩放/平移与标题重命名。
- **连续无限画布**：没有页片、分区、边框或分页标签；整个可见区域是一张连续的白色画布 + 世界对齐点阵，可以自由平移/缩放。元素使用世界坐标（`-500000..500000`），写不下时点击底部「空白区」或让 Agent 使用 `nextBlankArea` / `layout` 移到空白处继续；右下角「总览全部内容」一次看到全部内容。浏览器会把**真实视口**（中心坐标和可见宽高）上报给 Agent，Agent 也能看到内容包围盒与候选空白区域。
- **分步讲解**：`teach` 自动排版、编号，逐行保存可编辑的板书。课堂条展示当前步骤和理由，「讲解记录」可以回看步骤及公开回复。每一步的理由留在画布上，重新打开仍可阅读。
- **逐笔绘制**：Agent 新增的元素会在客户端按顺序出现——文字/形状淡入、箭头和直线沿路径画出、自由笔迹按折线长度逐段显现；同一批超过 7 个元素时自动加速错峰，避免等待过久。初始加载、刷新、用户自己的绘制和 `prefers-reduced-motion` 下不做动画。配合工具的小步指令，复杂图形会明显“一笔一笔”长出来。
- **插话和暂停**。在白板自己发起的模型生成期间，插话会先调用当前 Session 的取消接口，保留待处理消息，再通过原生 `steer` 发送一次新问题。已有板书保留，未提交的预览撤下。其他会话工作、工具执行中或无法确认生成来源时，沿用 Harness 的下一步插话机制。空闲时走 `queue`。点「暂停」只中止当前回合。
- **紧凑的底部交互区**：白板下方是一行统一输入栏：左侧麦克风、中间自适应多行输入框、右侧发送/自动朗读/语音设置。文本框支持直接粘贴长文案、`Enter` 发送、`Shift+Enter` 换行。白板发送不再修改或依赖主对话草稿，因此不会覆盖已经在主输入框写了一半的内容。语音监听/转写状态只在需要时以一行小字出现，不再常驻显示大段历史回复。
- **Agent 白板工具**：讲题用 `teach`，图示用 `add` 搭配 `say`。普通编辑保留 `get`、`update`、`delete`、`clear`、`set_title`、`replace`、`layout` 和 `cue`。
- **自动感知用户输入**：**每轮对话开始时以及画布每次修改后**，通过 DSH 的动态系统上下文注入最新白板快照（元素 id、文字、位置、颜色、连线端点）。即使白板没有变化，新一轮也会带上当前轮次的新快照，Agent 不会因为 Host 重载、缓存或跨轮对话而“失忆”。用户刚画的笔迹不需要额外工具调用就能被 Agent 看到；需要完整几何信息或分页时再调用 `whiteboard get`。
- **可见的白板记忆**：白板右上角新增「白板记忆」按钮。打开即可看到 Agent 当前可读取的白板快照、会话轮次、版本号与元素数量，以及本机持久化文件路径和保存时间；面板每 3 秒自动刷新，修改画布后也会立刻更新。
- **会话级持久化**：白板按 Session 存储在 `$DSH_HOME/whiteboard/`（默认 `~/.dsh/whiteboard/`）下的独立 JSON 文件中，采用原子写入；重新打开会话、刷新页面或重启 Host 后仍可恢复。Host/插件重载后的第一次模型步骤会同步回读磁盘快照，避免 Agent 首步漏看白板或忘记此前画过的内容。
- **DeepSeek 原生语音（默认）**：点击麦克风录音、再次点击结束；Host 把 16 kHz PCM 封装为 WAV，交给 DSH 内置的 `speechToText` 服务（`deepseek-asr` 提供方），使用 DSH 已登录的 DeepSeek 账号或 `DEEPSEEK_API_KEY`。转写文本自动进入当前对话；Agent 回复朗读走 DSH 内置 `textToSpeech`（DeepSeek TTS）或浏览器系统语音。**无需百炼 API Key**。设置里仍保留「百炼 Omni 实时」作为可选的第三方模式。
- **修改与重写能力**：快照中的每个元素都带 `by=agent` / `by=user` 标记。工具新增 `replace`（一次原子删除错误旧元素并添加修正版）与 `layout`（返回内容包围盒、按创建者统计、右侧/下方/左侧/上方空白候选）；系统提示明确要求：修正错误时更新或替换旧内容，不要只追加新版本而留下错误旧版；不要删除用户元素；新增内容优先使用空白区。
- **安全边界**：浏览器只访问 DSH 自带的已认证 RPC/WebSocket。默认语音通过 DSH 的 `speechToText` / `textToSpeech` 服务使用 DeepSeek（不在插件里保存额外密钥）；仅当手动切换到百炼模式时，才使用百炼，其 API Key 保存在 DSH 凭据库（记录键 `dsh-whiteboard/bailian`），不会返回浏览器、写入设置文件或日志。

## 使用方式

### 1. 打开白板

点击会话输入框下方的 **白板**，或用 `Tab` 聚焦后按 `Enter` 打开。也可以直接让 Agent 画图或整理思路。

> 在这个白板上画一个“用户问题 → DSH Agent → 白板工具 → 用户确认”的闭环，并标出哪一步是实时的。

Agent 调用 `whiteboard` 修改内容后，已打开的画布会同步更新。

### 2. 手绘与编辑

工具栏位于左侧（窄屏时为顶部横向滚动条）。快捷键：

| 工具 | 快捷键 | 工具 | 快捷键 |
| --- | --- | --- | --- |
| 选择 | `V` | 平移 | `H` / 按住空格拖动 |
| 文字 | `T` | 便签 | `S` |
| 矩形 | `R` | 椭圆 | `O` |
| 菱形 | `D` | 箭头 | `A` |
| 直线 | `L` | 画笔 | `P` |
| 擦除 | `E` | 删除所选 | `Delete` / `Backspace` |
| 撤销 | `⌘/Ctrl+Z` | 重做 | `⇧⌘/Ctrl+Shift+Z` 或 `Ctrl+Y` |

滚轮平移画布，`⌘/Ctrl + 滚轮` 缩放；右下角可缩放或「总览全部内容」，底部中央「空白区」会移到内容右侧的空白区域继续画。双击文字、便签或节点可编辑，文字/便签会随内容自动增高，`Esc` 取消，`⌘/Ctrl+Enter` 提交。

### 3. 在画板下方继续输入

白板下方是一个紧凑的统一输入区：左侧麦克风、中间文本输入框、右侧发送与语音辅助按钮。语音监听、转写、错误或提示只会在需要时以一行小字出现，不再常驻显示大段历史回复。

- 输入或粘贴内容后按 `Enter` 发送；`Shift+Enter` 换行；也可以点右侧按钮。白板发送不读取也不修改主对话草稿，因此不会覆盖你在主输入框写了一半的内容。
- **老师空闲时**：按钮是「发送」，消息通过当前 Session 的 `beginSubmission + prompt(..., 'queue')` 开始一轮，进入同一个 Agent、同一份会话历史与同一套白板工具权限。
- **老师正在工作时**：按钮自动变为橙色的「插话」，输入框提示也会改变；直接按 `Enter` 或点「插话」会以 `prompt(..., 'steer')` 送进当前轮的下一个步骤。老师会在下一步先回应你的想法，再继续原来的内容；状态行会显示“已插话”。语音转写同样优先走这条插话路径。
- **想立刻停下**：点直播条上的「暂停」。Host 会把 `agent.cancel({kind:'user'}, {keepInbox:true})` 发给当前会话，当前回合被中止、待处理输入保留，直播条立刻显示“已暂停，轮到你”。暂停不会清空你正在输入但还没发送的文字；你可以补充一句再发送。
- 点击左侧麦克风开始/结束录音；默认由 DSH 内置 DeepSeek 语音识别转写，转写文本进入同一个会话输入通道，和文本共享同一块白板。
- 右侧的扬声器图标是自动朗读开关，齿轮打开语音设置。

### 4. 结合图形讨论

1. 在白板内输入「画一个用 NTC 测温的电桥。先讨论如何判断电流方向，等我回答后再在图上标注。」画布会随绘图指令逐步更新。讲解记录默认收起，点击后浮在画布右上角，不改变画布高度。
2. 用画笔连续书写、圈出元件或选中对象，追问「我标出的这个元件换成另一个阻值会怎样？」选区最多同步 12 个已有元素的 id。模型能修改原图、补充新图形或用 `teach` 写推导。图上和文字推导中都可提问。
3. 问题显示在输入框上方。可以直接回答，也可以点「给个提示」或「下一步」。这些快捷操作发送真实消息，保留已有草稿。正在分行展示时，「下一步」会直接跳过这一行剩余的阅读时间。
4. 用 `fromId` 从首个变化的推导行重写。若范围里有用户编辑过的推导行，工具会拒绝重写。独立新题可用 `fresh`。

#### 白板附图

白板底部的文字和语音转写共用发送路径。默认「自动附图」会在视野中有新增或改变的用户对象、手绘或编辑过的推导行时，把当前可见白板渲染成 PNG，随消息交给该会话的模型。已发送且没有变化的标注不重复上传。模型需要支持图像输入，图像也会成为会话附件。图片长边最多 1536 像素，不含其他窗口、输入框、控件或未提交预览。

如需重看图、放大细节或核对模型自己的图，选择「每次附图」。选择「不附图」后仍会同步白板的文字、坐标、颜色和选区等结构化信息。未附图时笔迹摘要只有位置和点数，完整点列可用 `get` 读取。主聊天输入框不自动添加白板图像。

#### 响应时间和推理档位

- 「首笔」从白板提交消息计时，直到视野内第一次绘制新增或变化的 Agent 图元。包含临时预览，不包含读题提示。它与整图保存、模型整轮完成时间是三个不同指标。
- 已有推理档位默认保持不变。支持关闭推理的模型可选「仅本轮快画」，适合起草图、标注和调整位置。只在匹配的白板消息进入模型时临时关闭推理，整轮工具调用结束后恢复。需要计算、校验或复杂分析时应保留推理。其他档位会改变本会话后续的模型设置，也影响主聊天。
- Harness 提供工具参数流时，`add` 可预览逐个生成的完整图元，`teach` 可先预览首行算式，再显示依据。预览不加入撤销历史，正式执行成功后才写入文件。
- 打开白板时，同批推导中相邻行保留最多 1.75 秒阅读时间，扣除完整预览时间。关闭白板时不等待阅读。讲解记录和当轮问题是临时状态，重启后可从原对话继续，已保存的图形和推导仍在。

### 5. 无限画布、空白区与修改重写

- 画布是一整块连续平面，没有页片、分区线或分页标签；元素使用世界坐标（当前限制在 `-500000..500000`），可以自由平移缩放到空白处继续画。
- 点击底部「空白区」会跳到内容右侧的空白区域（再次点击继续向右移动）；也可以直接平移/缩放，或让 Agent 调用 `layout` / 使用 `nextBlankArea` 选择空白处。旧内容不会被擦除。
- 浏览器会把当前**视口**（中心坐标 `cx, cy` 与可见宽高）上报给 Host；Agent 每轮快照会写明 `User viewport`，当你说“在这里继续/这一页”时，它会优先在当前视野内落笔；视野满了就移到空白处。
- Agent 快照中的每个元素标注了 `by=agent` 或 `by=user`。修正错误时，提示要求它用 `update` 原地改，或用 `replace` 一次移除错误旧元素并添加修正版；不能只追加新版本而留下错误旧版，也不能删除用户元素（除非你明确要求）。
- 工具 `layout` 返回内容包围盒、agent/user 元素数量、右侧/下方/左侧/上方四个空白候选，并标出**完全重复的文案**（方便发现“旧错误版本 + 新修正版”同时残留）；工具每次返回也带 `bounds`、`nextBlankArea` 与当前 `view`。

### 6. 配置语音（默认 DeepSeek，内置）

打开白板后点击输入栏右侧的齿轮。默认「语音识别方式」是 **DeepSeek 语音识别（DSH 内置）**：

- 使用 DSH 已登录的 DeepSeek 账号，或 Host 的 `DEEPSEEK_API_KEY`；设置面板会显示 `DeepSeek 语音识别已就绪` 或未就绪原因。
- 录音结束后由 DSH 的 `speechToText` 服务（`deepseek-asr` 提供方）转写；转写文本进入当前 DSH Agent。文字与语音都在同一个 DeepSeek Agent 内理解并调用白板工具。
- 回复朗读默认走 DSH 的 `textToSpeech`（`deepseek-tts` 提供方）；没有可用语音合成时退回浏览器系统语音。自动朗读可在输入栏右侧的扬声器按钮随时开关。
- 这条默认路径不需要百炼 API Key，也不调用第三方语音平台。

如果确实需要使用阿里云百炼 Omni 实时转写，可在设置里切换「语音识别方式」为 **百炼 Omni 实时（第三方，可选）**，然后填写：

1. **实时模型**：默认 `qwen3.8-omni-flash-realtime`，可替换为账号中可用的其他实时模型 ID。
2. **地域**：`cn-beijing`（华北 2·北京）或 `ap-southeast-1`（新加坡）。
3. **业务空间 ID（Workspace ID）**：Qwen3.8-Omni-Realtime 使用业务空间专属地址，必须与 API Key 的地域一致。
4. **百炼 API Key**：在设置中填写后保存在 DSH 凭据库；留空时读取 Host 环境的 `DASHSCOPE_API_KEY`。

「连接参数」里可填写自定义 WebSocket 地址（`wss://…` 或本地调试用 `ws://…`）；留空时插件自动拼接：

```text
wss://{WorkspaceId}.{region}.maas.aliyuncs.com/api-ws/v1/realtime?model={model}
```

录音上限 30 秒，按 **点击麦克风** 开始、再次点击结束。自动朗读默认开启，可在输入栏右侧扬声器按钮关闭。

## 语音模型选型与架构

> 当前默认路径是 DSH 内置的 **DeepSeek 语音识别 + DeepSeek TTS**；以下百炼模型选型仅适用于手动切换后的可选的第三方实时模式。

### 默认路径：DSH 内置 DeepSeek

- **语音识别**：浏览器采集 16 kHz、16-bit、单声道 PCM；停止录音后由 Host 封装为 16 kHz 单声道 WAV，交给 DSH `ctx.speechToText`（`deepseek-asr` 提供方）转录。该提供方使用 `ctx.deepseekAuth` 的 DSH 账号或 DeepSeek API Key，调用 DeepSeek 的 `/v1/tools/asr`；音频不进入插件自己的第三方服务，也不需要配置百炼。
- **文本/语义理解**：白板底部文本输入框和语音转写最终都进入当前 DSH Session 的同一个 DeepSeek Agent；Agent 读取白板快照、调用 `whiteboard` 工具并决定是否修改/替换旧内容。
- **回复朗读**：走 DSH `ctx.textToSpeech`（默认 `deepseek-tts` 提供方，推理文本→24 kHz PCM）；浏览器负责播放。没有可用提供方时退回 Web Speech API。
- **限制**：DeepSeek ASR 是整段录音转写（点击麦克风录音、再次点击结束），不是流式全双工；如果需要边说边识别，可切换百炼 Omni 实时模式。DeepSeek ASR 是否可用取决于 DSH 账号/API Key 的登录与权限，设置面板会显示实时状态。

### 可选的百炼 Omni 实时模式

> 以下结论基于当前百炼模型目录与官方 Qwen-Omni-Realtime 指南（2026-12 查询）。实时模型与价格会更新，请以控制台为准；默认模式并不使用这些接口。

### 推荐模型

**首选 `qwen3.8-omni-flash-realtime`（Qwen3.8-Omni-Flash-Realtime）**：

- 官方文档在「实时音视频对话」中明确建议优先使用 **Qwen3.8-Omni-Flash-Realtime**；支持 WebSocket、WebRTC 与 AOQ 接入。
- 当前模型目录标注其支持工具调用、MCP 服务、语音打断与联网搜索；语音识别覆盖 113 种语种和方言，语音生成覆盖 36 种语种和方言。
- 模型目录当前标价（每百万 tokens）：音频输入 ¥6、文本/图片/视频输入 ¥1.5、文本输出 ¥4.5、文本+音频输出 ¥12。旧版 `qwen3-omni-flash-realtime-2025-09-15` 的音频输入为 ¥18.9、文本+音频输出 ¥75.1，因此新项目应优先 3.8。
- 当前目录和官方文档中**没有 “Qwen4 Omni Real-time”**。如果后续发布兼容的新模型，只需在语音设置中改模型 ID/地址，无需改插件代码。

其他可选项：

- `qwen3.8-omni-flash`：非实时全模态模型，100 万上下文、支持 function calling，适合对实时延迟不敏感的图片/文本/音频理解；不适合连贯的双向语音。
- `qwen3-asr-flash-realtime`：实时语音识别模型。Qwen3.8-Omni-Realtime 会话内置的输入音频转录固定使用它，所以插件不需要再单独配置 ASR 模型。

参考：

- [Qwen-Omni-Realtime 使用指南](https://help.aliyun.com/zh/model-studio/realtime)
- [Omni-Realtime 客户端事件](https://help.aliyun.com/zh/model-studio/client-events)

### 为什么不让 Omni 直接当第二个 Agent？

插件把 **Omni 实时会话当作语音前端**，而不是第二个会调用工具的自治 Agent：

1. 浏览器只负责采集 16 kHz、16-bit、单声道 PCM；Host 代理连接百炼，按官方 Manual 模式发送 `session.update`（`turn_detection: null`、16 kHz PCM 输入、`input_audio_transcription: { model: 'qwen3-asr-flash-realtime' }`）。
2. 录音提交后发送 `input_audio_buffer.commit`，插件接收 `conversation.item.input_audio_transcription.completed` 的转写文本（录音中同时透传 `delta` 做实时预览），不发送 `response.create`，也不让 Omni 生成音频回复或执行工具。
3. 转写文本通过当前会话的输入动作送入 **同一个 DSH Agent**。推理、白板工具调用、审批与会话日志仍完全由 DSH 掌握，不会出现两个 Agent 对同一块白板各自改写、状态不一致的问题。
4. Agent 回合结束时，插件取最后一段最终助手文本，通过 DSH 的 `textToSpeech` 服务合成 16-bit PCM 并推回浏览器播放；若 Host TTS 不可用，则退回系统 `speechSynthesis`。
5. 所有语音交互只在白板打开时存在；关闭白板会关闭语音 WebSocket、停止播放并释放麦克风。

这符合「语音只是交互方式，白板与 Agent 才是核心」的取舍。完整双工 Omni 工具调用可在未来作为另一种语音前端接入，但不应绕过 DSH 的会话与工具权限模型。

### 与官方文档对齐的实现细节

- **按说话轮次建连**：每次点击麦克风都会新建一条百炼实时会话，转写完成后立即异步关闭，不在插件侧保留跨轮音频上下文；这符合文档「每通会话结束后断开连接」的建议，也避免历史音频 Token 逐轮累积。
- **指令用于转写**：`session.instructions` 按官方 FAQ 的转写模板编写，仅输出逐字转写；同时补充 DeepSeek Harness、共享白板、圆周率、马鞍形等业务词，帮助识别专有名词。该字段是提示词引导，不等同于独立热词参数。
- **Manual 模式静音计费**：官方文档说明 Manual 模式下客户端提交的静音也计入音频输入用量，Qwen3.8-Omni 的输入音频约为 `音频秒数 × 7` Token。因此浏览器端在发送前过滤开头/结尾的静音（保留句中停顿），长时间无声时不会提交空录音。
- **输入上限与错误**：插件监听 `error`、`conversation.item.input_audio_transcription.failed` 与连接关闭事件，并把失败事件的 `message / code / param` 展示到语音控制台；15 秒建连超时、30 秒录音上限与 30 秒转写超时都有明确提示。
- **输出语音**：插件当前只取 Omni 实时会话的输入转写能力；Agent 回复朗读走 DSH 的 `textToSpeech`，因此不需要在百炼会话中启用 `response.audio.delta` 音频输出，也不会因 Omni 音频输出重复计费。若未来要做全双工 Omni 语音智能体，可再启用文档中的 VAD、Function Calling 与 `response.create` 流程。
- **未使用的文档能力**：当前不启用 Omni 的 Function Calling、MCP、`enable_search`、图片/视频输入或多声道空间音频；这些能力不应与现有 DSH 白板工具重复授权，后续如需可在独立语音模式中扩展。

## Agent 工具参考

`whiteboard` 是 `independent` Host 工具（不依赖执行主机）。坐标空间是一块连续无限大的平面，没有分页或分区：当前实现把世界坐标限制在 `-500000..500000`（横纵相同），单元素最大 1600×1000，整板最多 300 个元素。快照与 `get` 返回包含 `bounds`、`nextBlankArea`、用户视口 `view`，`layout` 动作返回更多空白候选与按创建者统计。

### 讲题示例

```json
{
  "action": "teach",
  "lines": [
    { "write": "S 断开，A、B 各自分压", "why": "开关断开，两条支路之间没有电流交换。" },
    { "write": "升温使 NTC 阻值减小，B 的电势下降", "why": "NTC 在右臂的下半段，它分得的电压随阻值减小。" }
  ],
  "question": "接通检流支路后，为什么不能直接把开路电势差当成检流电阻两端的电压？"
}
```

绘图、更新、替换和 `cue` 也支持可选的 `question`。一次 `teach` 接受 1–3 个步骤。每行的 `write`（最多 64 字）和 `why`（最多 100 字）都必填且各占一行。画布用一个普通 `text` 元素保存同一步的算式和依据，换行分隔。可选的 `question` 会阻止本轮后续白板写入，并提示 Agent 结束本轮等待回答。学生答题后可以继续写下一步或纠正误解。工具不会让 Agent 长时间挂起等待输入。

改题时将 `fromId` 放在 `lines` 之前，指向同一道题中第一条要改的板书。写入第一条修正时同步移除依赖它的后续旧行，其他题和学生笔迹保留。独立新题用 `fresh: true`。批次会先整体校验，再逐行提交。打断、并发修改或写入失败时，已提交的行留在画布上。图示操作可附 `step`、`say`、`plan`、`kind`，单独更新课堂条仍可用 `cue`。

### 元素类型与字段

| 类型 | 说明 | 关键字段 |
| --- | --- | --- |
| `text` | 画布文字 | `text`, `x`, `y`, `w`, `h`, `fontSize`, `align`, `color` |
| `sticky` | 便签 | `text`, `x`, `y`, `w`, `h`, `color`, `fontSize` |
| `rect` / `ellipse` / `diamond` | 流程图节点（可带文字） | `text`, `x`, `y`, `w`, `h`, `color`, `style` |
| `line` / `arrow` | 连线/箭头 | `from:{x,y}`, `to:{x,y}` 或 `points:[x1,y1,x2,y2]` |
| `draw` | 自由笔迹 | 绝对坐标 `points:[x1,y1,x2,y2,…]`，服务端归一化为元素相对几何 |

颜色可选：`ink`、`blue`、`green`、`amber`、`red`、`purple`、`gray`。位置限制在 `-500000..500000`；单个元素最大 1600×1000；整块白板最多 300 个元素，文字最多 2000 字符。每个元素带 `createdBy`（`agent` / `user`），快照中显示为 `by=agent` / `by=user`。

### 操作

| `action` | 参数 | 行为 |
| --- | --- | --- |
| `teach` | `lines`，可选 `question`、`fromId` 或 `fresh` | 逐行板书，保留每步依据，可在关键处停下提问 |
| `cue` | `step` / `say` / `plan` / `kind` 至少一项 | **只更新课堂直播**（不修改画布）：当前步骤、旁白、步骤清单与阶段；用于“先说出思路，再落笔”。 |
| `get` | 可选 `ids`、`limit`（1–120，默认 80）、`offset` | 读取元素、修订号、内容包围盒 `bounds`、下一空白区域 `nextBlankArea` 与用户视口 `view`；缺省分页返回 |
| `add` | `elements`（1–100 项）以及可选 `updates`、`step`、`say`、`question`、`plan`、`kind` | 一次提交可同时改动原图并添加新图元 |
| `update` | `updates:[{id, text?, x?, y?, w?, h?, color?, fontSize?, align?, style?}]` | 按 id 修改一个或多个元素 |
| `replace` | `ids`（1–100 项）+ `elements`（1–100 项） | **一次原子操作**：删除旧元素并添加修正版；用于“把错误内容擦掉重新写” |
| `delete` | `ids` | 删除指定元素 |
| `layout` | — | 只读检查：内容范围、agent/user 数量、右侧/下方/左侧/上方空白候选，以及完全重复文案 |
| `clear` | — | 清空整块白板 |
| `set_title` | `title` | 重命名白板（最多 80 字） |

每次成功修改都会递增 `revision`，记录 `lastActor`（`agent` / `user`），并立即推送给浏览器。浏览器手绘通过同一 Host 服务的 `mutate` 操作提交，因而 Agent 与用户不会互相覆盖整块状态。

`whiteboard` 的 `add` / `update` / `replace` / `delete` / `clear` 会同时更新课堂直播的“正在画图”状态与动作细节；`cue` 只更新直播。注意 `cue` 的返回值中 `revision` 不变，因为画布没有变化。

`bounds` 给出全部元素的包围盒；`nextBlankArea` 默认给出内容右侧 `240px` 外、`1200×800` 的空白区域；`layout` 的 `blankAreas` 还给出下方/左侧/上方候选，`duplicates` 列出完全重复的文案组及其 id。`view` 来自浏览器上报的当前视口 `{cx, cy, width, height, scale}`（仅保存在 Host 内存中，不写入白板 JSON；Host 重启后等待浏览器下次上报）。修正错误时优先使用 `update` 原地改或 `replace` 删除旧 id + 添加修正版，避免留下错误的旧内容。

## 数据与隐私

- 白板数据：`$DSH_HOME/whiteboard/<sha256(sessionId)>.json`（默认 `~/.dsh/whiteboard/`，目录权限 `0700`，文件权限 `0600`）；白板内「白板记忆」面板会显示实际文件路径、保存时间与 Agent 当前可读取的完整快照。Agent 的每次 `whiteboard` 工具调用同时写入 DSH Session 日志，模型既能在对话历史里看到自己做过什么，也能在每轮开始时收到当前画布的有界快照。写入类工具回执只回传摘要、版本和相关 id，详细几何信息按需用 `get` 读取。
- 课堂直播仅存在于 Host 内存，保留当前步骤、最近的问题和最多 1400 字符的公开回复尾部。白板插件忽略 `reasoning-delta`。学生消息与 Agent 回复仍走 Harness 的会话记录。
- 非敏感语音设置：`$DSH_HOME/whiteboard/voice.json`（`transcription: 'deepseek' | 'bailian'`、模型、地域、Workspace ID、自定义地址、朗读开关）。默认 `transcription: 'deepseek'`。
- DeepSeek 语音识别：WAV 只交给 DSH `ctx.speechToText` 的 `deepseek-asr` 提供方，由 DSH 的 DeepSeek 账号/API Key 发起请求；插件自身不另存 DeepSeek 密钥。
- 仅百炼模式：API Key 优先使用 DSH `credentials` 服务中的记录 `dsh-whiteboard/bailian`（`kind: 'grant'`）；未保存时读取 Host 的 `DASHSCOPE_API_KEY` 环境变量。设置接口只返回 `hasApiKey` / `apiKeySource`，从不返回密钥值。
- 音频只在点击麦克风录音时发送：DeepSeek 模式交给 DSH 内置服务，百炼模式通过 Host WebSocket 发往配置的百炼地址；关闭白板即停止。转写文本会作为用户消息进入当前 DSH 会话，受该会话的日志与同步策略约束。
- 会话日志不新增自定义事件类型：Agent 的绘制全部记录为普通 `whiteboard` 工具调用；回复朗读不会产生模型输入。

## 命令行安装与开发

如已注册 `dsh` 命令，桌面版先启动一次让它初始化配置，再完全退出应用。以下示例使用私有仓库地址，也可将地址替换为安装包或源码目录的绝对路径。选择你在用的那一行即可。

```bash
dsh plugin --profile desktop add git+https://github.com/charlescui/dsh-whiteboard.git
dsh plugin --profile web add git+https://github.com/charlescui/dsh-whiteboard.git
```

再次打开应用。安装或换版本请用 DSH 插件管理器，避免手改 profile。已有同名插件时，先确认来源再卸载旧插件、安装新包。使用源码链接的开发者可在原目录更新代码。详情见 [DSH 插件管理](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/client/ui-plugin-manager/README.zh.md)和[桌面端说明](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/README.zh.md)。

### 从源码生成安装包

在克隆的仓库根目录执行以下命令。构建工具只在开发机使用，目标电脑直接安装生成的 `.tgz`。React、界面组件与 WebSocket 服务由宿主环境提供。

```bash
npm ci
npm run pack:plugin   # 重新构建 client.js、运行测试，再用 npm pack 生成安装包
```

修改前端后运行 `npm run build`，本地目录安装支持客户端热加载。修改 Host 后按需重启。通过 Git 分发时，将更新后的 `client.js` 和源码（含新增的 `lib/` 文件）一起提交。可用 `npm run check` 在发布前验证构建与测试。

### 目录

```text
dsh-whiteboard/
├─ index.js                  Host 插件入口：工具、动态上下文、RPC、语音路由
├─ lib/
│  ├─ board.js               纯状态机、校验、持久化服务、提示上下文
│  ├─ tool.js                whiteboard Agent 工具
│  ├─ lesson.js              分步板书、改题布局与首行预览
│  ├─ live.js                临时课堂直播、阅读停顿和打断
│  ├─ quick-start.js         本轮快画与模型档位恢复
│  └─ voice.js               DeepSeek 内置语音识别 + 可选百炼实时桥、TTS 朗读
├─ client/src/
│  ├─ index.jsx              浏览器插件入口与 Slot 注册
│  ├─ WhiteboardCard.jsx     聊天输入框下方的白板按钮
│  ├─ WhiteboardOverlay.jsx  全屏白板模式、工具栏与过程直播承接
│  ├─ board-image.js         白板视野截图与附图判断
│  ├─ LiveTeacher.jsx        直播条、讲解记录、推理档位和暂停/继续
│  ├─ WhiteboardCanvas.jsx   Canvas 2D 编辑器与逐笔显示
│  ├─ canvas-model.js        绘制、逐笔揭露、命中测试、缩放
│  ├─ BoardComposer.jsx      白板下方文本输入；运行中自动切为「插话」
│  ├─ session-control.js     beginSubmission + prompt(queue/steer) 的会话发送封装
│  ├─ composer.js            旧版 InputActions 发送/保留草稿的兼容规划逻辑
│  ├─ space.js               客户端无限画布包围盒/空白区辅助
│  ├─ VoiceConsole.jsx       统一交互栏：录音、DeepSeek/百炼转写状态、朗读与播放
│  ├─ VoiceSettings.jsx      语音连接设置
│  ├─ MiniPreview.jsx        悬停或键盘聚焦时的缩略图
│  └─ styles.css             基于 --dsw-alias-* 的样式
├─ scripts/build-client.mjs  esbuild 打包为 DSH ModuleLoader 工厂
├─ test/                     数据层、工具、直播流、会话发送、语音测试
├─ client.js                 构建产物（已提交，供 Plugin Manager 加载）
├─ cordis.patch.yml          bundle patch
├─ locale/{zh,en}.json       插件显示元数据
└─ icon.svg                  原创白板图标
```

## 已知边界

- 画布是一块连续平面，坐标为 `-500000..500000`；超出此范围会被限制。暂不支持导入图片或导出文件。
- 白板是会话级共享，不是多人实时协作；同一会话的多个已登录标签页通过 Host 轮询和操作合并在同一状态上，但不做实时协同编辑冲突提示。
- 默认 DeepSeek 语音识别是整段录音转写（点击麦克风开始、再次点击结束），不是流式/全双工；需要 DeepSeek 账号登录或 `DEEPSEEK_API_KEY`。可选的百炼模式仍需兼容 `input_audio_transcription` 的 Qwen Omni 实时模型、Workspace ID 与 API Key。
- 键盘可切换工具、撤销/重做、删除所选并完整操作设置表单；在画布上落点创建、拖动与缩放元素目前使用指针、触控或手写笔。
- 白板底部交互区已提供文本输入与语音，但不会内嵌完整聊天流；需要查看完整对话历史时请关闭白板。白板文本/语音通过当前 Session 直接发送，不读取也不修改主输入框草稿，因此不会覆盖它。在白板发起的生成流中可以直接插话。若正在执行工具或会话由其他入口发起，插话可能到下一步才生效。需要立即中止时点「暂停」。
- 重载 Host 会清空课堂条、试写和临时问题。已经写入的步骤与理由保存在白板文件里。
- 逐笔显示是客户端演示层：Agent 一次 `add` 超过 7 个元素时按加速错峰呈现，旧元素与用户手绘不做动画；页面刷新、初始加载与 `prefers-reduced-motion` 下直接显示完整画布。
- 默认语音转写依赖 DSH 的 `speechToText` / `deepseek-asr` 提供方是否就绪；单元测试覆盖 WAV 封装、设置默认值与就绪状态；真实录音转写与音频回放需要在 DSH 账号/API Key 可用并授予麦克风权限后验证。
- 默认语音策略是“DSH 内置 DeepSeek 转写 + DSH TTS 朗读”，不是全双工常驻监听；可选的百炼模式是“Qwen Omni 实时转写 + DSH TTS 朗读”。两种模式都不让 Omni 直接成为第二个 Agent。
- 修改智能程度仍取决于模型判断：插件提供完整的 by=agent/user 快照、原子 `replace`、`layout` 空白区与明确的纠错提示，但不会自动判断数学/语义错误；如果你指出错误，Agent 应据此定位旧 id 并替换或删除重画。
- 浏览器端首次使用麦克风时，DSH 与操作系统仍会要求麦克风授权；插件不会绕过该授权。
