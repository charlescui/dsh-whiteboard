# 共享白板 · DSH Whiteboard

为 DeepSeek Harness 提供一个**对话级、双向实时同步的可视化白板**。聊天输入区会出现一张可点击的白板卡片；打开后进入全屏白板模式，用户手绘、Agent 用工具绘制，双方共用**一块连续无限大的画布**——没有分页、分块或边框，可以向任意方向平移缩放、在空白处继续画，不擦除旧内容。Agent 不再是“一口气给结果”：白板上方有**过程直播条**，实时显示老师正在思考、画图还是讲解，显示步骤清单、旁白和流式思考/回复；新元素会逐个出现，自由笔迹会沿路径一笔一笔画出来。白板下方保留紧凑的**文本 + DeepSeek 语音交互区**：老师工作时直接发送就是“插话”（steer），老师会在下一步先回应你；也可以一键「暂停」当前步骤。文字和语音最终都进入同一个 DeepSeek Agent；默认语音识别也使用 DSH 内置的 DeepSeek 服务，不需要第三方平台 API。

## 能力概览

- **聊天里的白板卡片**：常驻聊天输入区下方，实时显示元素数量、空白画布、Agent 更新状态与缩略预览；点击打开白板模式。
- **可视化编辑器**：选择、平移、文字、便签、矩形、椭圆、菱形、箭头、直线、自由画笔、橡皮擦；支持拖动、八向缩放手柄、多选/框选、双击编辑文字、撤销/重做、清空、缩放/平移与标题重命名。
- **连续无限画布**：没有页片、分区、边框或分页标签；整个可见区域是一张连续的白色画布 + 世界对齐点阵，可以自由平移/缩放。元素使用世界坐标（`-500000..500000`），写不下时点击底部「空白区」或让 Agent 使用 `nextBlankArea` / `layout` 移到空白处继续；右下角「总览全部内容」一次看到全部内容。浏览器会把**真实视口**（中心坐标和可见宽高）上报给 Agent，Agent 也能看到内容包围盒与候选空白区域。
- **过程透明的课堂直播**：白板上方的直播条常驻显示“老师空闲 / 正在思考 / 正在画图 / 正在讲解 / 已暂停 / 这一段讲完了”。展开「思路」后可以看到讲解步骤（已完成 / 进行中 / 待进行）、实时思考流、正在讲解的回复，以及用户刚插话的内容；直播条也会显示当前步骤、旁白摘要和进度条。
- **逐笔绘制**：Agent 新增的元素会在客户端按顺序出现——文字/形状淡入、箭头和直线沿路径画出、自由笔迹按折线长度逐段显现；同一批超过 7 个元素时自动加速错峰，避免等待过久。初始加载、刷新、用户自己的绘制和 `prefers-reduced-motion` 下不做动画。配合工具的小步指令，复杂图形会明显“一笔一笔”长出来。
- **实时插话与一键暂停**：老师运行时，白板输入框的发送按钮自动变为「插话」，主输入框和 `useInput` 的提交状态保持不变；发送走当前 Session 的 `beginSubmission + prompt(..., 'steer')`，消息进入当前轮的下一个步骤，老师会先回应再继续。直播条上的「暂停」调用 Host 的 `interrupt` → `agent.cancel({kind:'user'}, {keepInbox:true})`，立即中止当前回合并保留待处理输入；之后可直接接着追问。普通空闲时发送走正常 `queue` 回合。
- **紧凑的底部交互区**：白板下方是一行统一输入栏：左侧麦克风、中间自适应多行输入框、右侧发送/自动朗读/语音设置。文本框支持直接粘贴长文案、`Enter` 发送、`Shift+Enter` 换行。白板发送不再修改或依赖主对话草稿，因此不会覆盖已经在主输入框写了一半的内容。语音监听/转写状态只在需要时以一行小字出现，不再常驻显示大段历史回复。
- **Agent 白板工具 `whiteboard`**：同一个 Host 服务同时服务 UI 与 Agent，支持 `get`、`add`、`update`、`delete`、`clear`、`set_title`、`replace`、`layout` 和新增的 `cue`。普通绘图可以批量；教学/讲题时工具描述和系统提示要求先 `cue`（或给操作传 `step`、`say`、`plan`、`kind`）说明当前思路，再每次用 1–6 个元素小步落笔。
- **自动感知用户输入**：**每轮对话开始时以及画布每次修改后**，通过 DSH 的动态系统上下文注入最新白板快照（元素 id、文字、位置、颜色、连线端点）。即使白板没有变化，新一轮也会带上当前轮次的新快照，Agent 不会因为 Host 重载、缓存或跨轮对话而“失忆”。用户刚画的笔迹不需要额外工具调用就能被 Agent 看到；需要完整几何信息或分页时再调用 `whiteboard get`。
- **可见的白板记忆**：白板右上角新增「白板记忆」按钮。打开即可看到 Agent 当前可读取的白板快照、会话轮次、版本号与元素数量，以及本机持久化文件路径和保存时间；面板每 3 秒自动刷新，修改画布后也会立刻更新。
- **会话级持久化**：白板按 Session 存储在 `$DSH_HOME/whiteboard/`（默认 `~/.dsh/whiteboard/`）下的独立 JSON 文件中，采用原子写入；重新打开会话、刷新页面或重启 Host 后仍可恢复。Host/插件重载后的第一次模型步骤会同步回读磁盘快照，避免 Agent 首步漏看白板或忘记此前画过的内容。
- **DeepSeek 原生语音（默认）**：点击麦克风录音、再次点击结束；Host 把 16 kHz PCM 封装为 WAV，交给 DSH 内置的 `speechToText` 服务（`deepseek-asr` 提供方），使用 DSH 已登录的 DeepSeek 账号或 `DEEPSEEK_API_KEY`。转写文本自动进入当前对话；Agent 回复朗读走 DSH 内置 `textToSpeech`（DeepSeek TTS）或浏览器系统语音。**无需百炼 API Key**。设置里仍保留「百炼 Omni 实时」作为可选的第三方模式。
- **修改与重写能力**：快照中的每个元素都带 `by=agent` / `by=user` 标记。工具新增 `replace`（一次原子删除错误旧元素并添加修正版）与 `layout`（返回内容包围盒、按创建者统计、右侧/下方/左侧/上方空白候选）；系统提示明确要求：修正错误时更新或替换旧内容，不要只追加新版本而留下错误旧版；不要删除用户元素；新增内容优先使用空白区。
- **安全边界**：浏览器只访问 DSH 自带的已认证 RPC/WebSocket。默认语音通过 DSH 的 `speechToText` / `textToSpeech` 服务使用 DeepSeek（不在插件里保存额外密钥）；仅当手动切换到百炼模式时，才使用百炼，其 API Key 保存在 DSH 凭据库（记录键 `dsh-whiteboard/bailian`），不会返回浏览器、写入设置文件或日志。

## 使用方式

### 1. 打开白板

在任意会话的输入框下方找到 **共享白板** 卡片，点击 **打开白板**。也可以直接让 Agent 画图或整理思路，例如：

> 在这个白板上画一个“用户问题 → DSH Agent → 白板工具 → 用户确认”的闭环，并标出哪一步是实时的。

Agent 调用 `whiteboard` 后，卡片和已打开的白板会立刻更新，卡片显示“Agent 刚刚更新了白板”。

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

### 4. 过程直播与逐笔绘制

白板顶部新增一条常驻的「老师过程直播」：

- **状态**：老师空闲、正在思考、正在画图、正在讲解、已暂停、这一段讲完了；运行中有脉冲动效和进度条。
- **当前步骤**：显示 `第 N/M 步`、当前步骤标题和一句旁白；旁白来自 Agent 调用 `whiteboard` 时传入的 `say`。
- **展开思路**：点击「展开思路」可看到完整步骤清单、实时思考流、正在讲解的回复，以及你刚才说的话。直播流直接来自 DSH 的运行事件：`agent/status`、`agent/assistant-stream`（取有界的思考/回复尾部）、`agent/inbox/inserted`（用户消息）以及 `whiteboard` 工具上报的 `cue`。
- **暂停 / 插话**：运行中直播条上有「暂停」，输入栏按钮变为「插话」。两者都走同一个当前会话；详细行为见上一节。
- **逐笔绘制**：Agent 新写入的元素在浏览器端按顺序显现——文字/形状淡入、直线/箭头沿路径画出、自由笔迹按折线长度逐段显现；同一批超过 7 个元素时会自动加速错峰。初始加载、刷新、用户自己的绘制以及 `prefers-reduced-motion` 下不做动画。
- **Agent 协作约定**：系统提示与工具描述要求教学时先调用 `cue`（或给操作传 `step`、`say`、`plan`、`kind`）说明当前想法，再用小批次（约 1–6 个元素）落笔；收到用户插话时优先回应并调整，然后再继续。`plan` 可一次列出 3–6 个讲解步骤，直播条会随之显示进度。
- **边界**：直播流是临时的内存状态，不写入会话日志或白板 JSON；Host 重载后从空闲重新开始。`实时思考` 只展示流式推理的有界尾部（约 2200 字符），不是完整内部记录；可靠的教学过程以步骤清单、`say` 旁白和实际画布内容为准。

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

`whiteboard` 是 `independent` Host 工具（不依赖执行主机）。坐标空间是一块连续无限大的平面，没有分页或分区：当前实现把世界坐标限制在 `-500000..500000`（横纵相同），单元素最大 1600×1000，整板最多 300 个元素。快照与工具返回包含 `bounds`、`nextBlankArea`、用户视口 `view`，`layout` 动作返回更多空白候选与按创建者统计。

所有动作还支持四个可选的教学直播字段：`step`（当前步骤短标题，≤80 字）、`say`（一句课堂旁白，≤500 字）、`plan`（一次给出完整步骤标题数组，≤14 项）、`kind`（`think` / `draw` / `explain` / `done`）。它们只更新临时的课堂直播流，不改变白板内容；`cue` 动作专门用来在开始推理或落笔前说明当前步骤。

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
| `cue` | `step` / `say` / `plan` / `kind` 至少一项 | **只更新课堂直播**（不修改画布）：当前步骤、旁白、步骤清单与阶段；用于“先说出思路，再落笔”。 |
| `get` | 可选 `ids`、`limit`（1–120，默认 80）、`offset` | 读取元素、修订号、内容包围盒 `bounds`、下一空白区域 `nextBlankArea` 与用户视口 `view`；缺省分页返回 |
| `add` | `elements`（1–40 项）以及可选 `step`、`say`、`plan`、`kind` | 添加元素并返回新 id；教学时建议每次 1–6 个元素，分多次调用，让图形逐步出现 |
| `update` | `updates:[{id, text?, x?, y?, w?, h?, color?, fontSize?, align?, style?}]` | 按 id 修改一个或多个元素 |
| `replace` | `ids`（1–100 项）+ `elements`（1–40 项） | **一次原子操作**：删除旧元素并添加修正版；用于“把错误内容擦掉重新写” |
| `delete` | `ids` | 删除指定元素 |
| `layout` | — | 只读检查：内容范围、agent/user 数量、右侧/下方/左侧/上方空白候选，以及完全重复文案 |
| `clear` | — | 清空整块白板 |
| `set_title` | `title` | 重命名白板（最多 80 字） |

每次成功修改都会递增 `revision`，记录 `lastActor`（`agent` / `user`），并立即推送给浏览器。浏览器手绘通过同一 Host 服务的 `mutate` 操作提交，因而 Agent 与用户不会互相覆盖整块状态。

`whiteboard` 的 `add` / `update` / `replace` / `delete` / `clear` 会同时更新课堂直播的“正在画图”状态与动作细节；`cue` 只更新直播。注意 `cue` 的返回值中 `revision` 不变，因为画布没有变化。

`bounds` 给出全部元素的包围盒；`nextBlankArea` 默认给出内容右侧 `240px` 外、`1200×800` 的空白区域；`layout` 的 `blankAreas` 还给出下方/左侧/上方候选，`duplicates` 列出完全重复的文案组及其 id。`view` 来自浏览器上报的当前视口 `{cx, cy, width, height, scale}`（仅保存在 Host 内存中，不写入白板 JSON；Host 重启后等待浏览器下次上报）。修正错误时优先使用 `update` 原地改或 `replace` 删除旧 id + 添加修正版，避免留下错误的旧内容。

## 数据与隐私

- 白板数据：`$DSH_HOME/whiteboard/<sha256(sessionId)>.json`（默认 `~/.dsh/whiteboard/`，目录权限 `0700`，文件权限 `0600`）；白板内「白板记忆」面板会显示实际文件路径、保存时间与 Agent 当前可读取的完整快照。Agent 的每次 `whiteboard` 工具调用同时写入 DSH Session 日志，模型既能在对话历史里看到自己做过什么，也能在每轮开始时收到当前画布的全量快照。
- 课堂直播：仅存在于 Host 内存（每会话最多保留约 2200 字符思考尾部与 1400 字符回复尾部），不写入白板 JSON 或额外自定义会话事件；Host/插件重载后清空，历史思考仍以 DSH 自己的会话记录为准。用户插话、暂停和 Agent 的流式回复本身仍走正常 DSH Session 通道与日志。
- 非敏感语音设置：`$DSH_HOME/whiteboard/voice.json`（`transcription: 'deepseek' | 'bailian'`、模型、地域、Workspace ID、自定义地址、朗读开关）。默认 `transcription: 'deepseek'`。
- DeepSeek 语音识别：WAV 只交给 DSH `ctx.speechToText` 的 `deepseek-asr` 提供方，由 DSH 的 DeepSeek 账号/API Key 发起请求；插件自身不另存 DeepSeek 密钥。
- 仅百炼模式：API Key 优先使用 DSH `credentials` 服务中的记录 `dsh-whiteboard/bailian`（`kind: 'grant'`）；未保存时读取 Host 的 `DASHSCOPE_API_KEY` 环境变量。设置接口只返回 `hasApiKey` / `apiKeySource`，从不返回密钥值。
- 音频只在点击麦克风录音时发送：DeepSeek 模式交给 DSH 内置服务，百炼模式通过 Host WebSocket 发往配置的百炼地址；关闭白板即停止。转写文本会作为用户消息进入当前 DSH 会话，受该会话的日志与同步策略约束。
- 会话日志不新增自定义事件类型：Agent 的绘制全部记录为普通 `whiteboard` 工具调用；回复朗读不会产生模型输入。

## 安装与开发

本插件是 DSH 持久化 bundle，包名 `@local/dsh-whiteboard`，无需运行时 npm 依赖（`ws` 从 DSH 安装中解析；浏览器端 React 由 DSH 提供）。安装由 DSH 的插件管理流程完成，不要手工修改 profile 的 `package.json` / `cordis.patch.yml`。

```bash
cd dsh-whiteboard
npm install         # 仅安装构建期 esbuild
npm run build       # 生成 client.js
npm test            # Node 内置测试运行器
npm run check       # build + test
```

开发时修改 `client/src/*` 后运行 `npm run build`；DSH Desktop 的 Client HMR 会重新加载 `client.js`。Host 侧修改 `index.js` / `lib/*` 会在 profile 重新组合后生效。

### 目录

```text
dsh-whiteboard/
├─ index.js                  Host 插件入口：工具、动态上下文、RPC、语音路由
├─ lib/
│  ├─ board.js               纯状态机、校验、持久化服务、提示上下文
│  ├─ tool.js                whiteboard Agent 工具
│  ├─ live.js                临时课堂直播：步骤、旁白、思考/回复尾部、暂停状态
│  └─ voice.js               DeepSeek 内置语音识别 + 可选百炼实时桥、TTS 朗读
├─ client/src/
│  ├─ index.jsx              浏览器插件入口与 Slot 注册
│  ├─ WhiteboardCard.jsx     聊天输入区卡片
│  ├─ WhiteboardOverlay.jsx  全屏白板模式、工具栏与过程直播承接
│  ├─ LiveTeacher.jsx        直播条：状态、步骤、思考流、暂停/展开
│  ├─ WhiteboardCanvas.jsx   Canvas 2D 编辑器与逐笔显示
│  ├─ canvas-model.js        绘制、逐笔揭露、命中测试、缩放
│  ├─ BoardComposer.jsx      白板下方文本输入；运行中自动切为「插话」
│  ├─ session-control.js     beginSubmission + prompt(queue/steer) 的会话发送封装
│  ├─ composer.js            旧版 InputActions 发送/保留草稿的兼容规划逻辑
│  ├─ space.js               客户端无限画布包围盒/空白区辅助
│  ├─ VoiceConsole.jsx       统一交互栏：录音、DeepSeek/百炼转写状态、朗读与播放
│  ├─ VoiceSettings.jsx      语音连接设置
│  ├─ MiniPreview.jsx        卡片缩略图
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
- 白板底部交互区已提供文本输入与语音，但不会内嵌完整聊天流；需要查看完整对话历史时请关闭白板。白板文本/语音通过当前 Session 直接发送，不读取也不修改主输入框草稿，因此不会覆盖它。老师运行中发送会使用 `steer`；`steer` 在下一个步骤边界被模型接收，正在产生的单个 token 流或已开始的工具调用不会在任意字节处被抢占；需要立即中止当前回合时请点「暂停」。
- 课堂直播是临时内存状态：Host 重载或插件重载后会消失，不参与会话恢复；`实时思考` 仅显示当前流式推理的有界尾部（约 2200 字符），若模型不输出推理文本，则只显示步骤、旁白与操作状态。暂停会取消当前 Agent 回合（保留待处理输入），不是只暂停画笔动画。
- 逐笔显示是客户端演示层：Agent 一次 `add` 超过 7 个元素时按加速错峰呈现，旧元素与用户手绘不做动画；页面刷新、初始加载与 `prefers-reduced-motion` 下直接显示完整画布。
- 默认语音转写依赖 DSH 的 `speechToText` / `deepseek-asr` 提供方是否就绪；单元测试覆盖 WAV 封装、设置默认值与就绪状态；真实录音转写与音频回放需要在 DSH 账号/API Key 可用并授予麦克风权限后验证。
- 默认语音策略是“DSH 内置 DeepSeek 转写 + DSH TTS 朗读”，不是全双工常驻监听；可选的百炼模式是“Qwen Omni 实时转写 + DSH TTS 朗读”。两种模式都不让 Omni 直接成为第二个 Agent。
- 修改智能程度仍取决于模型判断：插件提供完整的 by=agent/user 快照、原子 `replace`、`layout` 空白区与明确的纠错提示，但不会自动判断数学/语义错误；如果你指出错误，Agent 应据此定位旧 id 并替换或删除重画。
- 浏览器端首次使用麦克风时，DSH 与操作系统仍会要求麦克风授权；插件不会绕过该授权。
