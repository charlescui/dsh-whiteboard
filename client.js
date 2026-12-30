window.__ModuleLoader__.load({
  id: '@local/dsh-whiteboard',
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// client/src/index.jsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react12 = require("react");

// client/src/locales.js
var NS = "dsh-whiteboard";
var zh = {
  "card.title": "\u767D\u677F",
  "card.offline": "\u79BB\u7EBF",
  "card.subtitle.agent": "Agent \u66F4\u65B0\u4E86\u767D\u677F \xB7 {count} \u4E2A\u5143\u7D20",
  "card.subtitle.count": "\u5DF2\u540C\u6B65 \xB7 {count} \u4E2A\u5143\u7D20",
  "card.subtitle.blank": "\u6253\u5F00\u753B\u5E03\uFF0C\u548C Agent \u4E00\u8D77\u753B",
  "card.subtitle.syncing": "\u6B63\u5728\u540C\u6B65\u2026",
  "card.subtitle.offline": "\u540C\u6B65\u4E2D\u65AD\uFF0C\u6B63\u5728\u91CD\u8BD5\u2026",
  "card.open": "\u6253\u5F00\u767D\u677F",
  "card.loading": "\u6B63\u5728\u8FDE\u63A5\u767D\u677F\u2026",
  "card.error": "\u767D\u677F\u6682\u4E0D\u53EF\u7528\uFF0C\u70B9\u51FB\u91CD\u8BD5",
  "ui.error.title": "\u767D\u677F\u754C\u9762\u6682\u65F6\u51FA\u9519",
  "ui.error.body": "\u767D\u677F\u6570\u636E\u548C\u753B\u5E03\u5185\u5BB9\u4ECD\u4FDD\u5B58\u5728\u672C\u673A\u3002\u70B9\u51FB\u201C\u91CD\u8BD5\u201D\u91CD\u65B0\u8F7D\u5165\u754C\u9762\u3002",
  "ui.error.retry": "\u91CD\u8BD5",
  "ui.error.details": "\u9519\u8BEF\u8BE6\u60C5",
  "board.aria": "\u5171\u4EAB\u767D\u677F",
  "export.open": "\u5BFC\u51FA",
  "export.title": "\u5BFC\u51FA\u767D\u677F",
  "export.scope": "\u5BFC\u51FA\u8303\u56F4",
  "export.all": "\u5168\u90E8\u5185\u5BB9",
  "export.selected": "\u5DF2\u9009\u5BF9\u8C61",
  "export.crop": "\u6846\u9009\u533A\u57DF",
  "export.redraw": "\u91CD\u65B0\u6846\u9009",
  "export.view": "\u5207\u56DE\u5F53\u524D\u89C6\u91CE",
  "export.overview": "\u67E5\u770B\u5168\u90E8\u5185\u5BB9",
  "export.back": "\u8FD4\u56DE\u9884\u89C8",
  "export.drag": "\u5728\u753B\u5E03\u4E0A\u62D6\u51FA\u77E9\u5F62\uFF0C\u677E\u5F00\u540E\u9884\u89C8\u6253\u5370\u6548\u679C\u3002",
  "export.preview": "A4 \u6253\u5370\u9884\u89C8",
  "export.direction": "\u7EB8\u5F20\u65B9\u5411",
  "export.auto": "\u81EA\u52A8",
  "export.landscape": "\u6A2A\u5411",
  "export.portrait": "\u7EB5\u5411",
  "export.margin": "PDF \u7B49\u6BD4\u5C45\u4E2D\uFF0C\u56DB\u8FB9\u81F3\u5C11\u7559 10 mm\u3002PNG \u4EC5\u4FDD\u7559\u6240\u9009\u8303\u56F4\u3002",
  "export.pdf": "\u4FDD\u5B58 A4 PDF",
  "export.png": "\u4FDD\u5B58 PNG",
  "export.empty": "\u6CA1\u6709\u53EF\u6253\u5370\u7684\u5185\u5BB9\uFF0C\u8BF7\u91CD\u65B0\u6846\u9009\u3002",
  "export.busy": "\u6B63\u5728\u751F\u6210\u6587\u4EF6\u2026",
  "export.saved": "\u5DF2\u4FDD\u5B58\u5230 {path}",
  "export.requested": "\u5DF2\u8BF7\u6C42\u4E0B\u8F7D\uFF0C\u8BF7\u67E5\u770B\u4E0B\u8F7D\u5217\u8868\u3002",
  "export.failed": "\u5BFC\u51FA\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002",
  "board.close": "\u5173\u95ED\u767D\u677F",
  "board.fullscreen": "\u5168\u5C4F",
  "board.exitFullscreen": "\u9000\u51FA\u5168\u5C4F",
  "board.fullscreenHint": "\u5F53\u524D\u73AF\u5883\u672A\u5141\u8BB8\u7CFB\u7EDF\u5168\u5C4F\uFF0C\u767D\u677F\u5DF2\u94FA\u6EE1\u7A97\u53E3\u3002",
  "board.exitFullscreenHint": "\u8BF7\u6309 Esc \u9000\u51FA\u5168\u5C4F\u3002",
  "board.title.aria": "\u767D\u677F\u6807\u9898\uFF0C\u70B9\u51FB\u91CD\u547D\u540D",
  "board.title.placeholder": "\u767D\u677F\u6807\u9898",
  "board.agentUpdated": "Agent \u5DF2\u66F4\u65B0",
  "board.synced": "\u5DF2\u540C\u6B65",
  "board.empty.title": "\u4ECE\u4E00\u7B14\u5F00\u59CB\uFF0C\u6216\u76F4\u63A5\u8BF4",
  "board.empty.hint": "\u9009\u4E00\u4E2A\u5DE5\u5177\u753B\uFF0C\u6216\u5728\u4E0B\u65B9\u8F93\u5165\u3001\u7C98\u8D34\u5185\u5BB9\uFF0C\u4E5F\u53EF\u4EE5\u70B9\u9EA6\u514B\u98CE\u8BF4\u8BDD\u3002Agent \u4E5F\u4F1A\u5728\u8FD9\u5757\u65E0\u9650\u753B\u5E03\u4E0A\u7EE7\u7EED\u753B\uFF1B\u5199\u4E0D\u4E0B\u65F6\u4F1A\u79FB\u5230\u7A7A\u767D\u5904\u3002",
  "board.empty.kbd": "\u53CC\u51FB\u6587\u5B57\u53EF\u7F16\u8F91 \xB7 \u7A7A\u683C\u62D6\u52A8\u753B\u5E03 \xB7 \u6EDA\u8F6E\u5E73\u79FB \xB7 \u753B\u5E03\u65E0\u9650\u5EF6\u4F38",
  "board.clear": "\u6E05\u7A7A",
  "board.confirmClear": "\u518D\u70B9\u4E00\u6B21\u6E05\u7A7A",
  "board.delete": "\u5220\u9664\u6240\u9009",
  "board.undo": "\u64A4\u9500",
  "board.redo": "\u91CD\u505A",
  "board.zoomIn": "\u653E\u5927",
  "board.zoomOut": "\u7F29\u5C0F",
  "board.fit": "\u603B\u89C8\u5168\u90E8\u5185\u5BB9",
  "board.sync.synced": "\u5DF2\u540C\u6B65",
  "board.sync.syncing": "\u540C\u6B65\u4E2D\u2026",
  "board.sync.error": "\u540C\u6B65\u5931\u8D25",
  "board.sync.rev": "\u7248\u672C {rev}",
  "board.loading": "\u6B63\u5728\u8F7D\u5165\u767D\u677F\u2026",
  "board.retry": "\u91CD\u8BD5",
  "board.dismiss": "\u5173\u95ED",
  "board.history": "\u5386\u53F2",
  "board.placeholder.text": "\u8F93\u5165\u6587\u5B57",
  "board.placeholder.sticky": "\u5199\u4E0B\u60F3\u6CD5",
  "board.textarea.aria": "\u7F16\u8F91\u56FE\u5F62\u6587\u5B57",
  "board.canvas.aria": "\u767D\u677F\u753B\u5E03\u3002\u4F7F\u7528\u5DE5\u5177\u680F\u6216\u5FEB\u6377\u952E\u521B\u5EFA\u548C\u7F16\u8F91\u56FE\u5F62\u3002",
  "board.toolbar.aria": "\u7ED8\u56FE\u5DE5\u5177",
  "board.colors.aria": "\u989C\u8272",
  "board.edit.hint": "\u53CC\u51FB\u6587\u5B57\u53EF\u7F16\u8F91",
  "board.agentBadge": "Agent \u66F4\u65B0",
  "board.closeSettings": "\u6536\u8D77\u8BBE\u7F6E",
  "memory.title": "\u767D\u677F\u8BB0\u5FC6",
  "memory.open": "\u67E5\u770B\u767D\u677F\u8BB0\u5FC6",
  "memory.close": "\u5173\u95ED\u767D\u677F\u8BB0\u5FC6",
  "memory.subtitle": "Agent \u770B\u5230\u4EC0\u4E48\u3001\u4FDD\u5B58\u5728\u54EA\u91CC\uFF0C\u90FD\u5728\u8FD9\u91CC\u900F\u660E\u53EF\u89C1\u3002",
  "memory.persisted": "\u5DF2\u6301\u4E45\u5316\u5230\u672C\u673A",
  "memory.notPersisted": "\u5C1A\u65E0\u6539\u52A8\uFF0C\u9996\u6B21\u7F16\u8F91\u540E\u6301\u4E45\u5316",
  "memory.path": "\u6301\u4E45\u5316\u4FDD\u5B58\u4F4D\u7F6E",
  "memory.copyPath": "\u590D\u5236\u8DEF\u5F84",
  "memory.copied": "\u5DF2\u590D\u5236",
  "memory.meta": "\u7248\u672C {rev} \xB7 {count} \u4E2A\u5143\u7D20 \xB7 \u4FDD\u5B58\u4E8E {time}",
  "memory.turn": "\u4F1A\u8BDD\u8F6E\u6B21 {turn}",
  "memory.snapshotTitle": "\u6A21\u578B\u5F53\u524D\u53EF\u8BFB\u53D6\u7684\u767D\u677F\u5FEB\u7167",
  "memory.snapshotHelp": "\u6BCF\u8F6E\u5BF9\u8BDD\u5F00\u59CB\u65F6\u81EA\u52A8\u5237\u65B0\uFF0C\u753B\u5E03\u4FEE\u6539\u540E\u4E5F\u4F1A\u7ACB\u523B\u66F4\u65B0\u3002\u4E0B\u9762\u662F Agent \u4E0B\u4E00\u8F6E\u5C06\u6536\u5230\u7684\u5B8C\u6574\u767D\u677F\u8BB0\u5FC6\u3002",
  "memory.emptySnapshot": "\u767D\u677F\u4E3A\u7A7A\u3002\u753B\u7B2C\u4E00\u7B14\u540E\uFF0CAgent \u4F1A\u5728\u4E0B\u4E00\u8F6E\u81EA\u52A8\u770B\u5230\u5B83\u3002",
  "memory.loading": "\u6B63\u5728\u8BFB\u53D6\u767D\u677F\u8BB0\u5FC6\u2026",
  "memory.error": "\u8BFB\u53D6\u767D\u677F\u8BB0\u5FC6\u5931\u8D25",
  "memory.sessionPersistenceNote": "\u6BCF\u4E2A\u767D\u677F\u6587\u4EF6\u6309 Session \u54C8\u5E0C\u547D\u540D\uFF0C\u4F4D\u4E8E $DSH_HOME/whiteboard/\uFF08\u9ED8\u8BA4 ~/.dsh/whiteboard/\uFF09\u3002\u5237\u65B0\u9875\u9762\u3001\u91CD\u542F Host \u6216\u63D2\u4EF6\u91CD\u8F7D\u540E\u90FD\u4F1A\u4ECE\u8FD9\u91CC\u6062\u590D\uFF0C\u5E76\u5728\u4E0B\u4E00\u6B21\u5BF9\u8BDD\u5F00\u59CB\u65F6\u91CD\u65B0\u4EA4\u7ED9 Agent\u3002",
  "canvas.nav": "\u65E0\u9650\u753B\u5E03\u5BFC\u822A",
  "canvas.blank": "\u7A7A\u767D\u533A",
  "canvas.blankHint": "\u79FB\u5230\u5185\u5BB9\u53F3\u4FA7\u7684\u7A7A\u767D\u533A\u57DF\u7EE7\u7EED\u753B\uFF08\u4E0D\u64E6\u9664\u65E7\u5185\u5BB9\uFF09",
  "composer.dock": "\u767D\u677F\u4EA4\u4E92\u533A",
  "composer.aria": "\u5728\u767D\u677F\u4E0B\u5411 Agent \u8F93\u5165\u6D88\u606F",
  "composer.placeholder": "\u5199\u4E0B\u95EE\u9898\u6216\u4F60\u7684\u60F3\u6CD5\u2026",
  "composer.send": "\u53D1\u9001",
  "composer.hint": "Enter \u53D1\u9001 \xB7 Shift+Enter \u6362\u884C \xB7 Agent \u5DE5\u4F5C\u65F6\u4E5F\u53EF\u7EE7\u7EED\u8F93\u5165",
  "composer.sending": "\u6B63\u5728\u53D1\u9001\u4E0A\u4E00\u6761\u2026",
  "composer.queued": "Agent \u6B63\u5728\u5904\u7406\uFF0C\u5DF2\u6392\u961F {count} \u6761\uFF08\u53EF\u7EE7\u7EED\u8F93\u5165\uFF09",
  "composer.sent": "\u5DF2\u53D1\u9001\u5230\u5F53\u524D\u5BF9\u8BDD",
  "composer.interject": "\u63D2\u8BDD",
  "composer.interjectPlaceholder": "\u968F\u65F6\u63D2\u8BDD\uFF0C\u6216\u6362\u4E2A\u601D\u8DEF\u2026",
  "composer.steered": "\u5DF2\u63D2\u8BDD\uFF0C\u6B63\u5728\u5904\u7406\u4F60\u7684\u95EE\u9898",
  "composer.sendingSteer": "\u6B63\u5728\u628A\u63D2\u8BDD\u4EA4\u7ED9\u8001\u5E08\u2026",
  "composer.interjectHint": "\u8001\u5E08\u6B63\u5728\u5DE5\u4F5C \xB7 \u76F4\u63A5\u53D1\u9001 = \u63D2\u8BDD\uFF0C\u8001\u5E08\u4F1A\u5148\u56DE\u5E94\u4F60\uFF1B\u60F3\u7ACB\u523B\u505C\u4E0B\u53EF\u70B9\u4E0A\u65B9\u300C\u6682\u505C\u300D",
  "composer.appended": "\u5BF9\u8BDD\u8F93\u5165\u6846\u91CC\u5DF2\u6709\u8349\u7A3F\uFF0C\u5DF2\u628A\u5185\u5BB9\u8FFD\u52A0\u5230\u8349\u7A3F\uFF1B\u56DE\u5230\u5BF9\u8BDD\u540E\u53D1\u9001\u3002",
  "composer.error": "\u53D1\u9001\u5931\u8D25\uFF1A{message}",
  "live.imageHint": "\u968F\u63D0\u95EE\u53D1\u9001\u5F53\u524D\u53EF\u89C1\u7684\u767D\u677F\u56FE\u50CF\u3002\u81EA\u52A8\u6A21\u5F0F\u4EC5\u5728\u6709\u65B0\u624B\u5199\u6216\u6807\u6CE8\u65F6\u9644\u56FE\u3002",
  "live.autoImage": "\u81EA\u52A8\u9644\u56FE",
  "live.alwaysImage": "\u6BCF\u6B21\u9644\u56FE",
  "live.noImage": "\u4E0D\u9644\u56FE",
  "live.inkTime": "\u9996\u7B14",
  "activity.sending": "\u6B63\u5728\u53D1\u9001",
  "activity.waiting": "\u5DF2\u53D1\u9001\uFF0C\u7B49\u5F85\u56DE\u5E94",
  "activity.steered": "\u5DF2\u63D2\u8BDD\uFF0C\u7B49\u5F85\u56DE\u5E94",
  "activity.thinking": "\u6B63\u5728\u601D\u8003",
  "activity.preparing": "\u6B63\u5728\u51C6\u5907\u7ED8\u56FE",
  "activity.drawing": "\u6B63\u5728\u7ED8\u56FE",
  "activity.replying": "\u6B63\u5728\u56DE\u590D",
  "activity.finishing": "\u6B63\u5728\u6536\u5C3E",
  "activity.pausing": "\u6B63\u5728\u6682\u505C",
  "activity.reconnecting": "\u6B63\u5728\u91CD\u8FDE",
  "activity.slowSend": "\u4ECD\u5728\u7B49\u5F85\u53D1\u9001\u786E\u8BA4",
  "activity.slowWait": "\u5C1A\u672A\u6536\u5230\u8FDB\u5EA6\uFF0C\u53EF\u67E5\u770B\u5BF9\u8BDD",
  "live.aria": "\u8001\u5E08\u8FC7\u7A0B\u76F4\u64AD",
  "live.status.idle": "\u53EF\u4EE5\u63D0\u95EE\u4E86",
  "live.status.thinking": "\u6B63\u5728\u8BFB\u9898",
  "live.status.drawing": "\u6B63\u5728\u677F\u4E66",
  "live.status.explaining": "\u8001\u5E08\u6B63\u5728\u8BB2\u89E3",
  "live.status.done": "\u8FD9\u4E00\u6BB5\u8BB2\u5B8C\u4E86",
  "live.status.paused": "\u5DF2\u6682\u505C\uFF0C\u8F6E\u5230\u4F60",
  "live.status.error": "\u76F4\u64AD\u72B6\u6001\u6682\u65F6\u4E0D\u53EF\u7528",
  "live.idleHint": "\u628A\u9898\u76EE\u5199\u5728\u4E0B\u9762\uFF0C\u6211\u4EEC\u4E00\u6B65\u4E00\u6B65\u6765\u3002",
  "live.thinkingHint": "\u53EF\u4EE5\u968F\u65F6\u8865\u5145\u6761\u4EF6\uFF0C\u6216\u8BF4\u8BF4\u4F60\u5361\u5728\u54EA\u4E00\u6B65\u3002",
  "live.drawingHint": "\u6B63\u5728\u628A\u56FE\u5F62\u4E00\u7B14\u4E00\u7B14\u753B\u51FA\u6765\u2026",
  "live.explainingHint": "\u6B63\u5728\u8BB2\u89E3\u5F53\u524D\u8FD9\u4E00\u6B65\u2026",
  "live.doneHint": "\u8FD9\u4E00\u6BB5\u5DF2\u8BB2\u5B8C\uFF0C\u6709\u7591\u95EE\u53EF\u4EE5\u7EE7\u7EED\u95EE\u3002",
  "live.pausedHint": "\u5DF2\u6682\u505C\u3002\u8865\u5145\u4F60\u7684\u60F3\u6CD5\uFF0C\u8001\u5E08\u4F1A\u5148\u56DE\u5E94\u4F60\u3002",
  "live.errorHint": "\u6682\u65F6\u8BFB\u4E0D\u5230\u76F4\u64AD\u72B6\u6001\uFF0C\u767D\u677F\u4ECD\u53EF\u6B63\u5E38\u4F7F\u7528\u3002",
  "live.expand": "\u8BB2\u89E3\u8BB0\u5F55",
  "live.collapse": "\u6536\u8D77\u8BB0\u5F55",
  "live.pause": "\u6682\u505C",
  "live.pausing": "\u6B63\u5728\u6682\u505C\u2026",
  "live.pauseHint": "\u6253\u65AD\u8001\u5E08\u5F53\u524D\u8FD9\u4E00\u6B65\uFF0C\u5148\u542C\u4F60\u8BF4\u3002\u672A\u53D1\u9001\u7684\u6587\u5B57\u4F1A\u4FDD\u7559\u3002",
  "live.steps": "\u8BB2\u89E3\u6B65\u9AA4",
  "live.planning": "\u6B63\u5728\u5F62\u6210\u8BB2\u89E3\u6B65\u9AA4\u2026",
  "live.noSteps": "\u8FD8\u6CA1\u6709\u6B65\u9AA4\uFF1B\u5F00\u59CB\u8BB2\u89E3\u540E\u4F1A\u9010\u6B65\u51FA\u73B0\u3002",
  "live.liveTag": "\u76F4\u64AD\u4E2D",
  "live.youSaid": "\u4F60\u521A\u624D\u8BF4",
  "live.reply": "\u6B63\u5728\u8BB2\u89E3",
  "live.processNote": "\u6709\u7591\u95EE\u968F\u65F6\u63D2\u8BDD\u3002\u70B9\u300C\u4E0B\u4E00\u6B65\u300D\u8DF3\u8FC7\u9605\u8BFB\u65F6\u95F4\uFF0C\u6216\u8BA9\u8001\u5E08\u63A5\u7740\u8BB2\u3002",
  "live.step": "\u7B2C {index} \u6B65",
  "live.reason": "\u8FD9\u4E00\u6B65\u7684\u4F9D\u636E",
  "live.reasonHint": "\u6BCF\u4E00\u6B65\u7684\u4F9D\u636E\u4E5F\u4F1A\u5199\u5728\u677F\u4E66\u4E0A\u3002",
  "live.prompt": "\u5148\u8BFB\u9898",
  "live.yourTurn": "\u7B49\u4F60\u56DE\u5E94",
  "live.preview": "\u6B63\u5728\u7ED8\u5236",
  "live.writing": "\u63A5\u7740\u770B\u8FD9\u4E00\u6B65\u7684\u4F9D\u636E\u3002",
  "live.next": "\u4E0B\u4E00\u6B65",
  "live.try": "\u8BA8\u8BBA",
  "live.hint": "\u7ED9\u4E2A\u63D0\u793A",
  "live.hintPrompt": "\u8FD9\u4E00\u6B65\u6211\u6709\u70B9\u5361\u4F4F\u4E86\uFF0C\u8BF7\u7ED9\u4E00\u4E2A\u5C0F\u63D0\u793A\uFF0C\u5148\u4E0D\u8981\u544A\u8BC9\u6211\u7B54\u6848\u3002",
  "live.continuePrompt": "\u8BF7\u4ECE\u5F53\u524D\u677F\u4E66\u63A5\u7740\u8BB2\u4E0B\u4E00\u6B65\uFF0C\u8BF4\u660E\u4E3A\u4EC0\u4E48\u8FD9\u6837\u505A\u3002",
  "live.once": "\u4EC5\u672C\u8F6E\u5FEB\u753B",
  "live.effortHint": "\u672C\u4F1A\u8BDD\u7684\u63A8\u7406\u5F3A\u5EA6\u4E5F\u5F71\u54CD\u4E3B\u5BF9\u8BDD\u3002\u201C\u4EC5\u672C\u8F6E\u5FEB\u753B\u201D\u53EA\u5BF9\u4E0B\u4E00\u8F6E\u767D\u677F\u6D88\u606F\u5173\u95ED\u63A8\u7406\uFF0C\u7ED3\u675F\u65F6\u6062\u590D\u3002\u9002\u5408\u753B\u56FE\u548C\u6807\u6CE8\u3002",
  "live.default": "\u4F1A\u8BDD\u9ED8\u8BA4",
  "live.low": "\u8F7B\u91CF\u601D\u8003",
  "live.high": "\u6DF1\u5165\u601D\u8003",
  "live.max": "\u6700\u6DF1\u601D\u8003",
  "live.off": "\u5173\u95ED\u63A8\u7406",
  "live.interruptError": "\u6682\u505C\u6CA1\u6709\u6210\u529F\uFF1A{message}\u3002\u8BF7\u518D\u8BD5\u4E00\u6B21\uFF0C\u6216\u76F4\u63A5\u53D1\u9001\u63D2\u8BDD\u3002",
  "live.stepDone": "\u5DF2\u5B8C\u6210",
  "live.stepActive": "\u8FDB\u884C\u4E2D",
  "live.stepPaused": "\u5DF2\u6682\u505C",
  "live.stepPending": "\u5F85\u8FDB\u884C",
  "tool.select": "\u9009\u62E9",
  "tool.hand": "\u5E73\u79FB",
  "tool.text": "\u6587\u5B57",
  "tool.sticky": "\u4FBF\u7B7E",
  "tool.rect": "\u77E9\u5F62",
  "tool.ellipse": "\u692D\u5706",
  "tool.diamond": "\u83F1\u5F62",
  "tool.arrow": "\u7BAD\u5934",
  "tool.line": "\u76F4\u7EBF",
  "tool.pen": "\u753B\u7B14",
  "tool.eraser": "\u64E6\u9664",
  "color.ink": "\u58A8\u8272",
  "color.blue": "\u84DD\u8272",
  "color.green": "\u7EFF\u8272",
  "color.amber": "\u7425\u73C0",
  "color.red": "\u7EA2\u8272",
  "color.purple": "\u7D2B\u8272",
  "color.gray": "\u7070\u8272",
  "voice.title": "\u8BED\u97F3",
  "voice.console.aria": "\u8BED\u97F3\u63A7\u5236\u53F0",
  "voice.start": "\u70B9\u51FB\u8BF4\u8BDD",
  "voice.stop": "\u7ED3\u675F\u5F55\u97F3",
  "voice.connecting": "\u6B63\u5728\u8FDE\u63A5\u767E\u70BC\u2026",
  "voice.listening": "\u6B63\u5728\u542C\u2026 \u70B9\u51FB\u7ED3\u675F",
  "voice.processing": "\u6B63\u5728\u8BC6\u522B\u2026",
  "voice.speaking": "Agent \u6B63\u5728\u56DE\u7B54\u2026",
  "voice.idle.hint": "\u70B9\u51FB\u9EA6\u514B\u98CE\uFF0C\u76F4\u63A5\u548C Agent \u8BF4",
  "voice.idle.sub": "\u8BED\u97F3\u8FDB\u5165\u5F53\u524D\u5BF9\u8BDD\uFF0CAgent \u8FB9\u542C\u8FB9\u753B",
  "voice.sent": "\u5DF2\u9001\u5165\u5F53\u524D\u5BF9\u8BDD",
  "voice.steered": "\u5DF2\u63D2\u8BDD\uFF0C\u6B63\u5728\u5904\u7406\u4F60\u7684\u95EE\u9898",
  "voice.sendFailed": "\u53D1\u9001\u5931\u8D25\uFF0C\u8BF7\u518D\u8BD5\u4E00\u6B21",
  "voice.drafted": "\u5DF2\u6709\u8349\u7A3F\uFF0C\u8F6C\u5199\u5DF2\u8FFD\u52A0\u5230\u8F93\u5165\u6846",
  "voice.locked": "\u8F93\u5165\u6846\u6B63\u5FD9\uFF0C\u8F6C\u5199\u5DF2\u6682\u5B58\uFF0C\u7A0D\u540E\u81EA\u52A8\u586B\u5165",
  "voice.empty": "\u6CA1\u6709\u542C\u6E05\uFF0C\u518D\u8BD5\u4E00\u6B21",
  "voice.timeout": "\u7B49\u5F85\u8D85\u65F6\uFF0C\u8BF7\u91CD\u8BD5",
  "voice.connectionFailed": "\u8BED\u97F3\u670D\u52A1\u8FDE\u63A5\u5931\u8D25",
  "voice.micDenied": "\u65E0\u6CD5\u4F7F\u7528\u9EA6\u514B\u98CE\uFF0C\u8BF7\u68C0\u67E5\u7CFB\u7EDF\u6743\u9650",
  "voice.micUnsupported": "\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u9EA6\u514B\u98CE\u5F55\u97F3",
  "voice.needConfig": "\u8BED\u97F3\u8F93\u5165\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u8BED\u97F3\u8BBE\u7F6E",
  "voice.recordingTooLong": "\u5F55\u97F3\u5DF2\u5230 30 \u79D2\u4E0A\u9650\uFF0C\u81EA\u52A8\u7ED3\u675F",
  "voice.lastTranscript": "\u4F60\u8BF4",
  "voice.lastReply": "Agent",
  "voice.settings": "\u8BED\u97F3\u8BBE\u7F6E",
  "voice.autoSpeak": "\u81EA\u52A8\u6717\u8BFB\u56DE\u590D",
  "voice.on": "\u5F00",
  "voice.off": "\u5173",
  "voice.stopHint": "\u70B9\u51FB\u9EA6\u514B\u98CE\u7ED3\u675F",
  "voice.provider": "\u8BED\u97F3\u8BC6\u522B\u65B9\u5F0F",
  "voice.provider.help": "\u4F18\u5148\u4F7F\u7528 DSH \u81EA\u5E26\u7684 DeepSeek \u8BED\u97F3\u8BC6\u522B\uFF1B\u9700\u8981\u65F6\u4E5F\u53EF\u5207\u6362\u5230\u963F\u91CC\u4E91\u767E\u70BC Omni \u5B9E\u65F6\u8F6C\u5199\u3002",
  "voice.provider.deepseek": "DeepSeek \u8BED\u97F3\u8BC6\u522B\uFF08DSH \u5185\u7F6E\uFF0C\u63A8\u8350\uFF09",
  "voice.provider.deepseekShort": "DeepSeek \u8BED\u97F3\u8BC6\u522B",
  "voice.provider.bailian": "\u767E\u70BC Omni \u5B9E\u65F6\uFF08\u7B2C\u4E09\u65B9\uFF0C\u53EF\u9009\uFF09",
  "voice.deepseek.ready": "DeepSeek \u8BED\u97F3\u8BC6\u522B\u5DF2\u5C31\u7EEA\uFF08\u4F7F\u7528 DSH \u5DF2\u767B\u5F55\u8D26\u53F7 / DEEPSEEK_API_KEY\uFF09",
  "voice.deepseek.unavailable": "DeepSeek \u8BED\u97F3\u8BC6\u522B\u5C1A\u672A\u5C31\u7EEA",
  "voice.deepseek.help": "\u5F55\u97F3\u7ED3\u675F\u540E\u4EA4\u7ED9 DSH \u5185\u7F6E speech-to-text \u670D\u52A1\u7684 deepseek-asr \u63D0\u4F9B\u65B9\u8F6C\u5199\uFF1B\u8F6C\u5199\u6587\u672C\u8FDB\u5165\u5F53\u524D\u5BF9\u8BDD\uFF0C\u7531\u540C\u4E00\u4E2A DeepSeek Agent \u7406\u89E3\u5E76\u8C03\u7528\u767D\u677F\u5DE5\u5177\u3002\u65E0\u9700\u767E\u70BC API Key\uFF0C\u4E5F\u4E0D\u7ECF\u8FC7\u7B2C\u4E09\u65B9\u5E73\u53F0\u3002",
  "voice.model": "\u5B9E\u65F6\u6A21\u578B",
  "voice.model.help": "\u9ED8\u8BA4 qwen3.8-omni-flash-realtime\uFF08\u963F\u91CC\u4E91\u767E\u70BC\uFF09",
  "voice.region": "\u5730\u57DF",
  "voice.region.cn": "\u534E\u5317 2\uFF08\u5317\u4EAC\uFF09",
  "voice.region.sg": "\u65B0\u52A0\u5761",
  "voice.workspace": "\u4E1A\u52A1\u7A7A\u95F4 ID",
  "voice.workspace.placeholder": "\u4F8B\u5982 ws_xxxxx",
  "voice.workspace.help": "Qwen3.8-Omni-Realtime \u4F7F\u7528\u4E1A\u52A1\u7A7A\u95F4\u4E13\u5C5E\u5730\u5740\uFF0C\u9700\u4E0E API Key \u7684\u5730\u57DF\u4E00\u81F4\u3002",
  "voice.endpoint": "\u81EA\u5B9A\u4E49 WebSocket \u5730\u5740\uFF08\u53EF\u9009\uFF09",
  "voice.endpoint.placeholder": "wss://workspace.cn-beijing.maas.aliyuncs.com/api-ws/v1/realtime",
  "voice.endpoint.help": "\u7559\u7A7A\u65F6\u6309\u4E1A\u52A1\u7A7A\u95F4\u548C\u5730\u57DF\u81EA\u52A8\u62FC\u63A5\uFF1B\u586B\u5199\u540E\u8986\u76D6\uFF0C\u672A\u5E26 model \u53C2\u6570\u4F1A\u81EA\u52A8\u8865\u4E0A\u3002",
  "voice.apiKey": "\u767E\u70BC API Key",
  "voice.apiKey.placeholderStored": "\u5DF2\u5B89\u5168\u4FDD\u5B58\uFF0C\u7559\u7A7A\u4FDD\u6301\u4E0D\u53D8",
  "voice.apiKey.placeholderEnv": "\u5DF2\u4ECE\u73AF\u5883\u53D8\u91CF\u8BFB\u53D6\uFF1B\u586B\u5199\u53EF\u8986\u76D6",
  "voice.apiKey.placeholderEmpty": "\u586B\u5165 DashScope API Key",
  "voice.apiKey.help": "\u5BC6\u94A5\u4FDD\u5B58\u5728 DSH \u51ED\u636E\u5E93\uFF0C\u4E0D\u4F1A\u56DE\u4F20\u5230\u6D4F\u89C8\u5668\u3002",
  "voice.key.saved": "API Key \u5DF2\u4FDD\u5B58\u5230 DSH \u51ED\u636E\u5E93",
  "voice.key.removed": "\u5DF2\u79FB\u9664\u4FDD\u5B58\u7684\u5BC6\u94A5",
  "voice.save": "\u4FDD\u5B58\u8BBE\u7F6E",
  "voice.saving": "\u6B63\u5728\u4FDD\u5B58\u2026",
  "voice.clearKey": "\u79FB\u9664\u5DF2\u4FDD\u5B58\u7684\u5BC6\u94A5",
  "voice.config.saved": "\u8BED\u97F3\u8BBE\u7F6E\u5DF2\u4FDD\u5B58",
  "voice.config.savedIncomplete": "\u5DF2\u4FDD\u5B58\uFF1B\u8FD8\u9700\u586B\u5199\u4E1A\u52A1\u7A7A\u95F4 ID \u6216\u81EA\u5B9A\u4E49\u5730\u5740\u624D\u80FD\u5F00\u59CB\u8BED\u97F3",
  "voice.config.error": "\u4FDD\u5B58\u5931\u8D25\uFF1A{message}",
  "voice.tts.ready": "\u56DE\u590D\u6717\u8BFB\uFF1ADSH \u8BED\u97F3\u5408\u6210\u5DF2\u5C31\u7EEA",
  "voice.tts.fallback": "\u56DE\u590D\u6717\u8BFB\uFF1A\u5C06\u4F7F\u7528\u7CFB\u7EDF\u8BED\u97F3",
  "voice.privacy": "DeepSeek \u8BED\u97F3\u8BC6\u522B\u7531 DSH \u5185\u7F6E\u670D\u52A1\u53D1\u9001\u5230 DeepSeek\uFF1B\u5982\u5207\u6362\u5230\u767E\u70BC Omni\uFF0C\u5219\u901A\u8FC7 Host \u4EE3\u7406\u53D1\u9001\u5230\u767E\u70BC\u3002\u8F6C\u5199\u6587\u672C\u8FDB\u5165\u5F53\u524D\u5BF9\u8BDD\u5E76\u53D7\u4F1A\u8BDD\u65E5\u5FD7\u7EA6\u675F\u3002",
  "voice.modelNote": "\u9ED8\u8BA4\u4F7F\u7528 DSH \u5185\u7F6E\u7684 DeepSeek \u8BED\u97F3\u8BC6\u522B\uFF08deepseek-asr\uFF09\u4E0E DeepSeek TTS\uFF1B\u767E\u70BC Omni \u5B9E\u65F6\u8F6C\u5199\u4EC5\u4F5C\u4E3A\u53EF\u9009\u7684\u7B2C\u4E09\u65B9\u6A21\u5F0F\u3002\u6587\u5B57\u4E0E\u8BED\u97F3\u6700\u7EC8\u90FD\u7531\u540C\u4E00\u4E2A DeepSeek Agent \u7406\u89E3\u548C\u6267\u884C\u3002",
  "voice.closeSettings": "\u6536\u8D77\u8BBE\u7F6E",
  "voice.advanced": "\u8FDE\u63A5\u53C2\u6570",
  "voice.keySource.stored": "\u5BC6\u94A5\u6765\u6E90\uFF1ADSH \u51ED\u636E\u5E93",
  "voice.keySource.env": "\u5BC6\u94A5\u6765\u6E90\uFF1ADASHSCOPE_API_KEY \u73AF\u5883\u53D8\u91CF",
  "voice.keySource.none": "\u5C1A\u672A\u914D\u7F6E\u5BC6\u94A5",
  "voice.autoSpeakShort": "\u6717\u8BFB",
  "error.generic": "\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"
};
var en = {
  "card.title": "Whiteboard",
  "card.offline": "Offline",
  "card.subtitle.agent": "Agent updated the board \xB7 {count} elements",
  "card.subtitle.count": "Synced \xB7 {count} elements",
  "card.subtitle.blank": "Open the canvas to draw with the Agent",
  "card.subtitle.syncing": "Syncing\u2026",
  "card.subtitle.offline": "Connection interrupted \u2014 retrying\u2026",
  "card.open": "Open whiteboard",
  "card.loading": "Connecting to whiteboard\u2026",
  "card.error": "Whiteboard unavailable \u2014 click to retry",
  "ui.error.title": "The whiteboard UI hit an error",
  "ui.error.body": "Your board and drawings are still saved on this machine. Click Retry to reload the interface.",
  "ui.error.retry": "Retry",
  "ui.error.details": "Error details",
  "board.aria": "Shared whiteboard",
  "export.open": "Export",
  "export.title": "Export whiteboard",
  "export.scope": "Export area",
  "export.all": "All content",
  "export.selected": "Selected objects",
  "export.crop": "Select region",
  "export.redraw": "Reselect region",
  "export.view": "Current view",
  "export.overview": "Show all",
  "export.back": "Back to preview",
  "export.drag": "Drag a rectangle on the canvas. Release to preview the print.",
  "export.preview": "A4 print preview",
  "export.direction": "Page orientation",
  "export.auto": "Auto",
  "export.landscape": "Landscape",
  "export.portrait": "Portrait",
  "export.margin": "The PDF centers the drawing with at least 10 mm margins. The PNG contains just the export area.",
  "export.pdf": "Save A4 PDF",
  "export.png": "Save PNG",
  "export.empty": "Nothing to print. Select a different region.",
  "export.busy": "Preparing file\u2026",
  "export.saved": "Saved to {path}",
  "export.requested": "Download requested. Check your downloads.",
  "export.failed": "Export failed. Please try again.",
  "board.close": "Close whiteboard",
  "board.fullscreen": "Full screen",
  "board.exitFullscreen": "Exit full screen",
  "board.fullscreenHint": "Full screen is unavailable. The board fills the window.",
  "board.exitFullscreenHint": "Press Esc to exit full screen.",
  "board.title.aria": "Whiteboard title \u2014 click to rename",
  "board.title.placeholder": "Whiteboard title",
  "board.agentUpdated": "Agent updated",
  "board.synced": "Synced",
  "board.empty.title": "Start with a stroke, or just speak",
  "board.empty.hint": "Pick a tool, type or paste below, or tap the mic and speak. The Agent can draw, add notes, and connect ideas on this infinite canvas \u2014 and moves to blank space when it runs out.",
  "board.empty.kbd": "Double-click text to edit \xB7 Space-drag to pan \xB7 Scroll to move \xB7 canvas extends infinitely",
  "board.clear": "Clear",
  "board.confirmClear": "Click again to clear",
  "board.delete": "Delete selection",
  "board.undo": "Undo",
  "board.redo": "Redo",
  "board.zoomIn": "Zoom in",
  "board.zoomOut": "Zoom out",
  "board.fit": "Overview of all content",
  "board.sync.synced": "Synced",
  "board.sync.syncing": "Syncing\u2026",
  "board.sync.error": "Sync failed",
  "board.sync.rev": "Rev {rev}",
  "board.loading": "Loading whiteboard\u2026",
  "board.retry": "Retry",
  "board.dismiss": "Dismiss",
  "board.history": "History",
  "board.placeholder.text": "Type text",
  "board.placeholder.sticky": "Write an idea",
  "board.textarea.aria": "Edit element text",
  "board.canvas.aria": "Whiteboard canvas. Use the toolbar or keyboard shortcuts to create and edit elements.",
  "board.toolbar.aria": "Drawing tools",
  "board.colors.aria": "Colors",
  "board.edit.hint": "Double-click text to edit",
  "board.agentBadge": "Agent update",
  "board.closeSettings": "Close settings",
  "memory.title": "Board memory",
  "memory.open": "View board memory",
  "memory.close": "Close board memory",
  "memory.subtitle": "See exactly what the Agent sees and where it is saved.",
  "memory.persisted": "Persisted on this machine",
  "memory.notPersisted": "No changes yet \u2014 persisted after the first edit",
  "memory.path": "Persistent storage path",
  "memory.copyPath": "Copy path",
  "memory.copied": "Copied",
  "memory.meta": "Rev {rev} \xB7 {count} elements \xB7 saved {time}",
  "memory.turn": "Session turn {turn}",
  "memory.snapshotTitle": "The board snapshot the model can read",
  "memory.snapshotHelp": "Refreshed at the start of every turn and immediately after canvas changes. This is the complete board memory the Agent will receive on its next turn.",
  "memory.emptySnapshot": "The board is empty. After the first mark, the Agent will see it automatically next turn.",
  "memory.loading": "Loading board memory\u2026",
  "memory.error": "Could not load board memory",
  "memory.sessionPersistenceNote": "Each board file is named by a hash of its Session and lives under $DSH_HOME/whiteboard/ (default ~/.dsh/whiteboard/). It is restored after reloads, Host restarts, and plugin reloads, then handed back to the Agent at the start of the next turn.",
  "canvas.nav": "Infinite canvas navigation",
  "canvas.blank": "Blank area",
  "canvas.blankHint": "Move to blank space to the right of all content and keep drawing without erasing",
  "composer.dock": "Whiteboard interaction area",
  "composer.aria": "Message the Agent from below the whiteboard",
  "composer.placeholder": "Ask or share an idea\u2026",
  "composer.send": "Send",
  "composer.hint": "Enter sends \xB7 Shift+Enter adds a line \xB7 keep typing while the Agent works",
  "composer.sending": "Sending the previous message\u2026",
  "composer.queued": "Agent is working \u2014 {count} message(s) queued (keep typing)",
  "composer.sent": "Sent to this conversation",
  "composer.interject": "Interject",
  "composer.interjectPlaceholder": "Ask or change direction\u2026",
  "composer.steered": "Interjection sent",
  "composer.sendingSteer": "Handing your interjection to the teacher\u2026",
  "composer.interjectHint": "Teacher is working \xB7 sending now = interject; the teacher will answer you first. Use Pause above to stop immediately.",
  "composer.appended": "The chat composer already had a draft, so your text was appended; return to the chat to send it.",
  "composer.error": "Could not send: {message}",
  "live.imageHint": "Attach the visible board. Auto sends new handwriting and annotations.",
  "live.autoImage": "Auto image",
  "live.alwaysImage": "Always attach",
  "live.noImage": "No image",
  "live.inkTime": "First ink",
  "activity.sending": "Sending",
  "activity.waiting": "Sent, waiting for reply",
  "activity.steered": "Interjection sent",
  "activity.thinking": "Thinking",
  "activity.preparing": "Preparing to draw",
  "activity.drawing": "Drawing",
  "activity.replying": "Replying",
  "activity.finishing": "Finishing up",
  "activity.pausing": "Pausing",
  "activity.reconnecting": "Reconnecting",
  "activity.slowSend": "Awaiting confirmation",
  "activity.slowWait": "Check chat for updates",
  "live.aria": "Live classroom process",
  "live.status.idle": "Teacher is free",
  "live.status.thinking": "Teacher is thinking",
  "live.status.drawing": "Teacher is drawing",
  "live.status.explaining": "Teacher is explaining",
  "live.status.done": "This part is done",
  "live.status.paused": "Paused \u2014 your turn",
  "live.status.error": "Live status is unavailable",
  "live.idleHint": "Ask a question; the teacher will think, speak and draw step by step.",
  "live.thinkingHint": "Reading the question and planning the next step\u2026",
  "live.drawingHint": "Drawing the idea stroke by stroke\u2026",
  "live.explainingHint": "Explaining the current step\u2026",
  "live.doneHint": "This part is finished \u2014 ask a follow-up any time.",
  "live.pausedHint": "Paused. Add your thought and the teacher will respond first.",
  "live.errorHint": "Live status is temporarily unavailable; the board still works.",
  "live.expand": "Lesson notes",
  "live.collapse": "Hide notes",
  "live.pause": "Pause",
  "live.pausing": "Pausing\u2026",
  "live.pauseHint": "Stop the teacher\u2019s current step so they can hear you first. Unsent text is kept.",
  "live.steps": "Lesson steps",
  "live.planning": "Planning the lesson steps\u2026",
  "live.noSteps": "No steps yet; they will appear as the lesson starts.",
  "live.liveTag": "LIVE",
  "live.youSaid": "You just said",
  "live.reply": "Now explaining",
  "live.processNote": "Ask a question at any time. Next skips the reading pause or asks the teacher to continue.",
  "live.step": "Step {index}",
  "live.reason": "Why this step works",
  "live.reasonHint": "Look for the reason under each line of work.",
  "live.prompt": "Reading the question",
  "live.yourTurn": "Your turn",
  "live.preview": "Drafting",
  "live.writing": "Watch for the reason below this line.",
  "live.next": "Next",
  "live.try": "Your turn",
  "live.hint": "Hint",
  "live.hintPrompt": "I am stuck on this step. Please give me a small hint without revealing the answer.",
  "live.continuePrompt": "Continue from this board with the next step and explain why it works.",
  "live.once": "Quick turn",
  "live.effortHint": "Session effort also affects chat. Quick turn turns off reasoning for one whiteboard turn only.",
  "live.default": "Session default",
  "live.low": "Quick",
  "live.high": "High",
  "live.max": "Maximum",
  "live.off": "Reasoning off",
  "live.interruptError": "Pause failed: {message}. Try again or send an interjection directly.",
  "live.stepDone": "Done",
  "live.stepActive": "In progress",
  "live.stepPaused": "Paused",
  "live.stepPending": "Pending",
  "tool.select": "Select",
  "tool.hand": "Pan",
  "tool.text": "Text",
  "tool.sticky": "Sticky note",
  "tool.rect": "Rectangle",
  "tool.ellipse": "Ellipse",
  "tool.diamond": "Diamond",
  "tool.arrow": "Arrow",
  "tool.line": "Line",
  "tool.pen": "Pen",
  "tool.eraser": "Eraser",
  "color.ink": "Ink",
  "color.blue": "Blue",
  "color.green": "Green",
  "color.amber": "Amber",
  "color.red": "Red",
  "color.purple": "Purple",
  "color.gray": "Gray",
  "voice.title": "Voice",
  "voice.console.aria": "Voice console",
  "voice.start": "Tap to speak",
  "voice.stop": "Stop recording",
  "voice.connecting": "Connecting to Model Studio\u2026",
  "voice.listening": "Listening\u2026 tap to finish",
  "voice.processing": "Transcribing\u2026",
  "voice.speaking": "Agent is replying\u2026",
  "voice.idle.hint": "Tap the mic and talk to the Agent",
  "voice.idle.sub": "Speech goes into this conversation while the Agent draws",
  "voice.sent": "Sent to the conversation",
  "voice.steered": "Interjection sent",
  "voice.sendFailed": "Could not send \u2014 try again",
  "voice.drafted": "You had a draft \u2014 the transcript was appended",
  "voice.locked": "Composer busy \u2014 transcript saved and will be added when ready",
  "voice.empty": "I did not catch that \u2014 try again",
  "voice.timeout": "Timed out \u2014 try again",
  "voice.connectionFailed": "Could not connect to the voice service",
  "voice.micDenied": "Microphone unavailable \u2014 check system permission",
  "voice.micUnsupported": "Microphone recording is not supported here",
  "voice.needConfig": "Voice input is not ready \u2014 check voice settings",
  "voice.recordingTooLong": "Reached the 30-second limit \u2014 stopping",
  "voice.lastTranscript": "You said",
  "voice.lastReply": "Agent",
  "voice.settings": "Voice settings",
  "voice.autoSpeak": "Read replies aloud",
  "voice.on": "on",
  "voice.off": "off",
  "voice.stopHint": "tap the mic to stop",
  "voice.provider": "Speech recognition",
  "voice.provider.help": "DeepSeek speech recognition is built into DSH and preferred; switch to Alibaba Model Studio Omni realtime only if needed.",
  "voice.provider.deepseek": "DeepSeek speech recognition (DSH built-in, recommended)",
  "voice.provider.deepseekShort": "DeepSeek speech recognition",
  "voice.provider.bailian": "Model Studio Omni realtime (third-party, optional)",
  "voice.deepseek.ready": "DeepSeek speech recognition is ready (DSH account or DEEPSEEK_API_KEY)",
  "voice.deepseek.unavailable": "DeepSeek speech recognition is not ready",
  "voice.deepseek.help": "After you stop recording, the audio is transcribed by DSH\u2019s built-in speech-to-text service via its deepseek-asr provider. The transcript enters this conversation and the same DeepSeek Agent understands it and calls whiteboard tools. No Model Studio API key or third-party platform is involved.",
  "voice.model": "Realtime model",
  "voice.model.help": "Default: qwen3.8-omni-flash-realtime on Alibaba Cloud Model Studio",
  "voice.region": "Region",
  "voice.region.cn": "China North 2 (Beijing)",
  "voice.region.sg": "Singapore",
  "voice.workspace": "Workspace ID",
  "voice.workspace.placeholder": "e.g. ws_xxxxx",
  "voice.workspace.help": "Qwen3.8-Omni-Realtime uses a workspace-scoped URL; keep it in the same region as the API key.",
  "voice.endpoint": "Custom WebSocket URL (optional)",
  "voice.endpoint.placeholder": "wss://workspace.cn-beijing.maas.aliyuncs.com/api-ws/v1/realtime",
  "voice.endpoint.help": "Leave blank to build it from Workspace ID and region. When set, it overrides those fields and appends the model query if missing.",
  "voice.apiKey": "Model Studio API key",
  "voice.apiKey.placeholderStored": "Stored securely \u2014 leave blank to keep",
  "voice.apiKey.placeholderEnv": "Loaded from environment; enter to override",
  "voice.apiKey.placeholderEmpty": "Enter your DashScope API key",
  "voice.apiKey.help": "The key is saved in the DSH credential store and is never sent back to the browser.",
  "voice.key.saved": "API key saved to the DSH credential store",
  "voice.key.removed": "Stored API key removed",
  "voice.save": "Save settings",
  "voice.saving": "Saving\u2026",
  "voice.clearKey": "Remove stored key",
  "voice.config.saved": "Voice settings saved",
  "voice.config.savedIncomplete": "Saved; add a Workspace ID or custom URL to start using voice",
  "voice.config.error": "Save failed: {message}",
  "voice.tts.ready": "Reply audio: DSH speech synthesis is ready",
  "voice.tts.fallback": "Reply audio: will fall back to system speech",
  "voice.privacy": "DeepSeek speech recognition sends audio to DeepSeek through DSH\u2019s built-in service; if you switch to Model Studio Omni, it is proxied through the Host to Alibaba Cloud. The transcript enters this conversation and stays subject to session logging.",
  "voice.modelNote": "By default, voice uses DSH\u2019s built-in DeepSeek speech recognition (deepseek-asr) and DeepSeek TTS. Model Studio Omni realtime transcription remains an optional third-party mode. Both text and speech are ultimately understood and executed by the same DeepSeek Agent.",
  "voice.closeSettings": "Close settings",
  "voice.advanced": "Connection",
  "voice.keySource.stored": "Key source: DSH credential store",
  "voice.keySource.env": "Key source: DASHSCOPE_API_KEY environment",
  "voice.keySource.none": "No API key configured",
  "voice.autoSpeakShort": "Read aloud",
  "error.generic": "Something went wrong \u2014 try again"
};

// client/src/constants.js
var BOARD_WIDTH = 1600;
var BOARD_HEIGHT = 1e3;
var WORLD_MIN = -5e5;
var WORLD_MAX = 5e5;
var BLANK_AREA_WIDTH = 1200;
var BLANK_AREA_HEIGHT = 800;
var BLANK_AREA_GAP = 240;
var PALETTE = {
  ink: { hex: "#475569", text: "#475569", soft: "#e2e8f0", sticky: "#e5e7eb", labelKey: "color.ink" },
  blue: { hex: "#3b82f6", text: "#2563eb", soft: "#dbeafe", sticky: "#c7ddff", labelKey: "color.blue" },
  green: { hex: "#10b981", text: "#047857", soft: "#d1fae5", sticky: "#c7f2df", labelKey: "color.green" },
  amber: { hex: "#f59e0b", text: "#b45309", soft: "#fef3c7", sticky: "#ffe39a", labelKey: "color.amber" },
  red: { hex: "#ef4444", text: "#dc2626", soft: "#fee2e2", sticky: "#ffc8c4", labelKey: "color.red" },
  purple: { hex: "#8b5cf6", text: "#6d28d9", soft: "#ede9fe", sticky: "#ddd5ff", labelKey: "color.purple" },
  gray: { hex: "#94a3b8", text: "#475569", soft: "#e2e8f0", sticky: "#e2e8f0", labelKey: "color.gray" }
};
var COLOR_KEYS = ["ink", "blue", "green", "amber", "red", "purple"];
var TOOLS = [
  { id: "select", key: "v", icon: "select", labelKey: "tool.select" },
  { id: "hand", key: "h", icon: "hand", labelKey: "tool.hand" },
  { id: "text", key: "t", icon: "text", labelKey: "tool.text" },
  { id: "sticky", key: "s", icon: "sticky", labelKey: "tool.sticky" },
  { id: "rect", key: "r", icon: "rect", labelKey: "tool.rect" },
  { id: "ellipse", key: "o", icon: "ellipse", labelKey: "tool.ellipse" },
  { id: "diamond", key: "d", icon: "diamond", labelKey: "tool.diamond" },
  { id: "arrow", key: "a", icon: "arrow", labelKey: "tool.arrow" },
  { id: "line", key: "l", icon: "line", labelKey: "tool.line" },
  { id: "pen", key: "p", icon: "pen", labelKey: "tool.pen" },
  { id: "eraser", key: "e", icon: "eraser", labelKey: "tool.eraser" }
];
var TOOL_IDS = new Set(TOOLS.map((tool) => tool.id));
var DEFAULT_SIZES = {
  text: [320, 120],
  sticky: [224, 168],
  rect: [200, 124],
  ellipse: [200, 124],
  diamond: [200, 124]
};
function newId(prefix = "el") {
  const random = globalThis.crypto?.randomUUID?.().replaceAll("-", "").slice(0, 12) ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}_${random}`;
}

// client/src/canvas-model.js
var FONT_FAMILY = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", system-ui, sans-serif';
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}
function cssColor(element, name, fallback) {
  if (!element || typeof getComputedStyle !== "function") return fallback;
  const value = getComputedStyle(element).getPropertyValue(name).trim();
  return value || fallback;
}
function readTheme(stage) {
  return {
    ink: cssColor(stage, "--dsw-alias-label-primary", "#0f172a"),
    secondary: cssColor(stage, "--dsw-alias-label-secondary", "#64748b"),
    brand: cssColor(stage, "--dsw-alias-brand-primary", "#3b82f6"),
    paper: cssColor(stage, "--dsw-alias-bg-layer-1", "#ffffff"),
    border: cssColor(stage, "--dsw-alias-border-l2", "#cbd5e1"),
    grid: cssColor(stage, "--dsw-alias-border-l2", "#cbd5e1")
  };
}
function strokeColor(theme, color) {
  if (color === "ink") return theme.ink;
  return PALETTE[color]?.hex ?? PALETTE.blue.hex;
}
function roundedRect(ctx, x, y, w, h13, r) {
  const radius = Math.min(Math.max(0, r), w / 2, h13 / 2);
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h13, radius);
    return;
  }
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h13 - radius);
  ctx.quadraticCurveTo(x + w, y + h13, x + w - radius, y + h13);
  ctx.lineTo(x + radius, y + h13);
  ctx.quadraticCurveTo(x, y + h13, x, y + h13 - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
function wrapText(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of String(text ?? "").split("\n")) {
    if (paragraph === "") {
      lines.push("");
      continue;
    }
    let line = "";
    for (const char of Array.from(paragraph)) {
      const candidate = line + char;
      if (line && ctx.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = char;
      } else {
        line = candidate;
      }
    }
    lines.push(line);
  }
  return lines;
}
function estimateTextHeight(element, text) {
  const fontSize = element.fontSize || 24;
  const padding = element.type === "sticky" ? 18 : 4;
  const innerW = Math.max(20, element.w - padding * 2);
  if (typeof document === "undefined") return element.h;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return element.h;
  if (element.lesson) return clamp(lessonLayout(ctx, { ...element, text }).height, 48, BOARD_HEIGHT);
  ctx.font = `${element.type === "sticky" ? 600 : 500} ${fontSize}px ${FONT_FAMILY}`;
  const lines = wrapText(ctx, text, innerW);
  return clamp(Math.ceil(lines.length * fontSize * 1.34 + padding * 2 + 8), 24, BOARD_HEIGHT);
}
function layoutTextBlock(ctx, content, innerW, fontSize, align) {
  ctx.font = `${align === "center" ? 600 : 500} ${fontSize}px ${FONT_FAMILY}`;
  ctx.textAlign = align === "center" ? "center" : "left";
  return { lines: wrapText(ctx, content, innerW), lineHeight: fontSize * 1.34 };
}
function printedTextBounds(ctx, element) {
  const { x, y, w, h: h13, text, align } = element;
  const { lines, lineHeight } = layoutTextBlock(ctx, text, Math.max(1, w - 8), element.fontSize || 24, align);
  const origin = x + (align === "center" ? w / 2 : 4);
  let left = x + w;
  let right = x;
  for (const line of lines) {
    const metrics = ctx.measureText(line);
    left = Math.min(left, origin - metrics.actualBoundingBoxLeft);
    right = Math.max(right, origin + metrics.actualBoundingBoxRight);
  }
  if (!(right > left)) return element;
  return { x: left, y, w: right - left, h: Math.min(h13, lines.length * lineHeight + 8) };
}
function drawTextBlock(ctx, text, x, y, w, h13, fontSize, color, align, theme, { padding = 10, valign = "center", placeholder = "", placeholderOpacity = 0.45, opacity = 1 } = {}) {
  const innerX = x + padding;
  const innerY = y + padding;
  const innerW = Math.max(1, w - padding * 2);
  const innerH = Math.max(1, h13 - padding * 2);
  const content = text && text.length > 0 ? text : placeholder;
  if (!content) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(innerX - 2, innerY - 2, innerW + 4, innerH + 4);
  ctx.clip();
  const { lines, lineHeight } = layoutTextBlock(ctx, content, innerW, fontSize, align);
  ctx.textBaseline = "alphabetic";
  const totalHeight = lines.length * lineHeight;
  const startY = valign === "top" ? innerY + fontSize : innerY + Math.max(fontSize, (innerH - totalHeight) / 2 + fontSize * 0.86);
  ctx.fillStyle = color;
  ctx.globalAlpha = (text && text.length > 0 ? 1 : placeholderOpacity) * opacity;
  lines.forEach((line, index) => {
    const tx = align === "center" ? innerX + innerW / 2 : innerX;
    ctx.fillText(line, tx, startY + index * lineHeight, innerW);
  });
  ctx.restore();
}
var rowLayouts = /* @__PURE__ */ new WeakMap();
function lessonLayout(ctx, element) {
  if (rowLayouts.has(element)) return rowLayouts.get(element);
  const [work, ...notes] = element.text.split("\n");
  const size = element.fontSize;
  const noteSize = Math.round(size * 0.7);
  const width = Math.max(20, element.w - 70);
  const mainFont = `600 ${size}px ${FONT_FAMILY}`;
  const noteFont = `500 ${noteSize}px ${FONT_FAMILY}`;
  ctx.font = mainFont;
  const main = wrapText(ctx, work, width);
  ctx.font = noteFont;
  const why = notes.length ? wrapText(ctx, notes.join("\n"), width) : [];
  const height = Math.ceil(19 + (main.length * size + why.length * noteSize) * 1.34);
  const layout = { main, why, mainFont, noteFont, noteSize, height };
  rowLayouts.set(element, layout);
  return layout;
}
function drawLesson(ctx, element, theme, color, reveal) {
  const { x, y, w, h: h13, fontSize } = element;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h13);
  ctx.clip();
  const { main, why, mainFont, noteFont, noteSize } = lessonLayout(ctx, element);
  const number = String(element.lesson.number).padStart(2, "0");
  ctx.font = `600 19px ${FONT_FAMILY}`;
  ctx.textBaseline = "top";
  ctx.fillStyle = theme.brand;
  ctx.fillText(number, x + 4, y + 13, 34);
  ctx.fillStyle = theme.border;
  ctx.fillRect(x + 15, y + 42, 2, Math.max(0, h13 - 53));
  let top = y + 6;
  const paint = (lines, font, size, ink, fraction) => {
    ctx.font = font;
    ctx.fillStyle = ink;
    let remaining = Math.ceil(lines.join("").length * clamp(fraction, 0, 1));
    for (const line of lines) {
      const text = remaining >= line.length ? line : Array.from(line).slice(0, Math.max(0, remaining)).join("");
      if (text) ctx.fillText(text, x + 56, top);
      remaining -= line.length;
      top += size * 1.34;
    }
  };
  paint(main, mainFont, fontSize, color, reveal / 0.5);
  top += 6;
  paint(why, noteFont, noteSize, theme.secondary, (reveal - 0.5) / 0.5);
  ctx.restore();
}
function absolutePoints(element) {
  const points2 = element.points?.length ? element.points : [0, 1, 1, 0];
  const out = [];
  for (let index = 0; index + 1 < points2.length; index += 2) {
    out.push([element.x + element.w * points2[index], element.y + element.h * points2[index + 1]]);
  }
  return out;
}
function drawStroke(ctx, pts) {
  if (pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 2) {
    ctx.lineTo(pts[1][0], pts[1][1]);
  } else {
    for (let index = 1; index < pts.length - 1; index += 1) {
      const midX = (pts[index][0] + pts[index + 1][0]) / 2;
      const midY = (pts[index][1] + pts[index + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[index][0], pts[index][1], midX, midY);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  }
  ctx.stroke();
}
function partialStrokePoints(points2, progress) {
  if (progress >= 1 || points2.length < 2) return points2;
  const lengths = [];
  let total = 0;
  for (let index = 1; index < points2.length; index += 1) {
    const length = Math.hypot(points2[index][0] - points2[index - 1][0], points2[index][1] - points2[index - 1][1]);
    lengths.push(length);
    total += length;
  }
  if (total <= 0) return points2.slice(0, 2);
  let remaining = total * Math.max(0, progress);
  const out = [points2[0]];
  for (let index = 1; index < points2.length; index += 1) {
    const length = lengths[index - 1];
    if (remaining >= length) {
      out.push(points2[index]);
      remaining -= length;
      continue;
    }
    const fraction = length > 0 ? remaining / length : 0;
    out.push([
      points2[index - 1][0] + (points2[index][0] - points2[index - 1][0]) * fraction,
      points2[index - 1][1] + (points2[index][1] - points2[index - 1][1]) * fraction
    ]);
    break;
  }
  return out;
}
function drawElement(ctx, element, theme, { placeholder = "", placeholderOpacity = 0.45, skipText = false, reveal = 1, printing = false } = {}) {
  const opacity = clamp(Number.isFinite(reveal) ? reveal : 1, 0, 1);
  if (opacity <= 0) return;
  const color = strokeColor(theme, element.color);
  const textColor = element.color === "ink" ? theme.ink : PALETTE[element.color]?.text ?? color;
  const fontSize = element.fontSize || 24;
  if (printing && !element.text) skipText = true;
  const textOpts = {
    placeholder: element.type === "text" ? placeholder || "Text" : element.type === "sticky" ? placeholder || "Note" : "",
    placeholderOpacity,
    opacity
  };
  switch (element.type) {
    case "figure": {
      if (!element.scene) break;
      const { width, height, parts } = element.scene;
      const k = Math.min(element.w / width, element.h / height);
      ctx.save();
      ctx.translate(element.x, element.y);
      ctx.scale(k, k);
      for (const [i, part] of parts.entries()) {
        const progress = clamp(opacity * 1.35 - i / parts.length * 0.35, 0, 1);
        if (part.halo && progress > 0) {
          ctx.save();
          ctx.globalAlpha = 0.94 * progress;
          ctx.fillStyle = theme.paper;
          ctx.fillRect(part.x + 3, part.y + 5, part.w - 6, part.h - 10);
          ctx.restore();
        }
        drawElement(ctx, part, theme, { reveal: progress, printing: true });
      }
      ctx.restore();
      break;
    }
    case "text": {
      if (element.lesson && !skipText) {
        drawLesson(ctx, element, theme, textColor, opacity);
        break;
      }
      if (!skipText) drawTextBlock(ctx, element.text, element.x, element.y, element.w, element.h, fontSize, textColor, element.align || "left", theme, { padding: 4, valign: "top", ...textOpts });
      break;
    }
    case "sticky": {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.save();
      ctx.shadowColor = printing ? "transparent" : "rgba(15, 23, 42, 0.16)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 7;
      roundedRect(ctx, element.x, element.y, element.w, element.h, 12);
      ctx.fillStyle = PALETTE[element.color]?.sticky ?? PALETTE.amber.sticky;
      ctx.fill();
      ctx.restore();
      ctx.save();
      roundedRect(ctx, element.x, element.y, element.w, element.h, 12);
      ctx.strokeStyle = "rgba(15, 23, 42, 0.10)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      if (!skipText) drawTextBlock(ctx, element.text, element.x, element.y, element.w, element.h, fontSize, "#263241", element.align || "left", theme, { padding: 18, valign: "center", placeholder: textOpts.placeholder || "Write an idea", placeholderOpacity: 0.42, opacity });
      ctx.restore();
      break;
    }
    case "rect": {
      ctx.save();
      ctx.globalAlpha = opacity;
      roundedRect(ctx, element.x, element.y, element.w, element.h, 18);
      ctx.save();
      ctx.globalAlpha = 0.1 * opacity;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.2;
      ctx.setLineDash(element.style === "dashed" ? [12, 9] : []);
      ctx.stroke();
      ctx.restore();
      if (!skipText) drawTextBlock(ctx, element.text, element.x, element.y, element.w, element.h, fontSize, textColor, element.align || "center", theme, { padding: 14, opacity });
      ctx.restore();
      break;
    }
    case "ellipse": {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      ctx.ellipse(element.x + element.w / 2, element.y + element.h / 2, element.w / 2, element.h / 2, 0, 0, Math.PI * 2);
      ctx.save();
      ctx.globalAlpha = (element.dot ? 1 : 0.1) * opacity;
      ctx.fillStyle = color;
      if (!element.outline) ctx.fill();
      ctx.restore();
      if (element.dot) {
        ctx.restore();
        break;
      }
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.2;
      ctx.setLineDash(element.style === "dashed" ? [12, 9] : []);
      ctx.stroke();
      ctx.restore();
      if (!skipText) drawTextBlock(ctx, element.text, element.x + element.w * 0.13, element.y, element.w * 0.74, element.h, fontSize, textColor, element.align || "center", theme, { padding: 4, opacity });
      ctx.restore();
      break;
    }
    case "diamond": {
      ctx.save();
      ctx.globalAlpha = opacity;
      const cx = element.x + element.w / 2;
      const cy = element.y + element.h / 2;
      ctx.beginPath();
      ctx.moveTo(cx, element.y);
      ctx.lineTo(element.x + element.w, cy);
      ctx.lineTo(cx, element.y + element.h);
      ctx.lineTo(element.x, cy);
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha = 0.1 * opacity;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.2;
      ctx.lineJoin = "round";
      ctx.setLineDash(element.style === "dashed" ? [12, 9] : []);
      ctx.stroke();
      ctx.restore();
      if (!skipText) drawTextBlock(ctx, element.text, element.x + element.w * 0.18, element.y, element.w * 0.64, element.h, fontSize, textColor, element.align || "center", theme, { padding: 4, opacity });
      ctx.restore();
      break;
    }
    case "line":
    case "arrow": {
      const pts = partialStrokePoints(absolutePoints(element), opacity);
      if (pts.length < 2) break;
      const end = pts.at(-1);
      let last = pts.length - 2;
      while (last >= 0 && pts[last][0] === end[0] && pts[last][1] === end[1]) last--;
      if (last < 0) break;
      const start = pts[last];
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = element.weight ?? 3.6;
      if (element.weight === 1) ctx.globalAlpha = 0.32;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.setLineDash(element.style === "dashed" ? [12, 9] : []);
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]);
      ctx.stroke();
      if (element.type === "arrow" && opacity > 0.88) {
        ctx.globalAlpha = clamp((opacity - 0.88) / 0.12, 0, 1);
        ctx.setLineDash([]);
        const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
        const head = Math.min(24, Math.max(12, Math.hypot(end[0] - start[0], end[1] - start[1]) * 0.22));
        ctx.beginPath();
        ctx.moveTo(end[0] - head * Math.cos(angle - 0.48), end[1] - head * Math.sin(angle - 0.48));
        ctx.lineTo(end[0], end[1]);
        ctx.lineTo(end[0] - head * Math.cos(angle + 0.48), end[1] - head * Math.sin(angle + 0.48));
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case "draw": {
      if (opacity <= 0) break;
      const points2 = partialStrokePoints(absolutePoints(element), opacity);
      if (points2.length < 2) break;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      drawStroke(ctx, points2);
      ctx.restore();
      break;
    }
    default:
      break;
  }
}
function drawSelection(ctx, elements, selectedIds, theme, scale) {
  const selected = elements.filter((element) => selectedIds.includes(element.id));
  if (selected.length === 0) return;
  const pad = 8 / Math.max(scale, 0.25);
  const stroke = theme.brand;
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6 / Math.max(scale, 0.25);
  ctx.setLineDash([6 / Math.max(scale, 0.25), 5 / Math.max(scale, 0.25)]);
  for (const element of selected) {
    roundedRect(ctx, element.x - pad * 0.35, element.y - pad * 0.35, element.w + pad * 0.7, element.h + pad * 0.7, 8 / Math.max(scale, 0.25));
    ctx.stroke();
  }
  ctx.restore();
  if (selected.length === 1) {
    const box = selected[0];
    const handles = handlePoints(box, pad);
    const size = 9 / Math.max(scale, 0.25);
    ctx.save();
    for (const point2 of Object.values(handles)) {
      roundedRect(ctx, point2.x - size / 2, point2.y - size / 2, size, size, size * 0.28);
      ctx.fillStyle = theme.paper;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.8 / Math.max(scale, 0.25);
      ctx.stroke();
    }
    ctx.restore();
  }
}
function handlePoints(element, pad = 10) {
  const left = element.x - pad * 0.35;
  const top = element.y - pad * 0.35;
  const right = element.x + element.w + pad * 0.35;
  const bottom = element.y + element.h + pad * 0.35;
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  return {
    nw: { x: left, y: top },
    n: { x: cx, y: top },
    ne: { x: right, y: top },
    e: { x: right, y: cy },
    se: { x: right, y: bottom },
    s: { x: cx, y: bottom },
    sw: { x: left, y: bottom },
    w: { x: left, y: cy }
  };
}
function hitHandle(element, x, y, scale) {
  const radius = 11 / Math.max(scale, 0.25);
  const handles = handlePoints(element, 8 / Math.max(scale, 0.25));
  for (const [name, point2] of Object.entries(handles)) {
    if (Math.hypot(point2.x - x, point2.y - y) <= radius) return name;
  }
  return null;
}
function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy;
  if (lengthSq === 0) return Math.hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lengthSq, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function containsPoint(element, x, y, tolerance = 10) {
  if (element.type === "line" || element.type === "arrow" || element.type === "draw") {
    const points2 = absolutePoints(element);
    const limit = Math.max(10, tolerance);
    for (let index = 0; index + 1 < points2.length; index += 1) {
      if (distanceToSegment(x, y, points2[index][0], points2[index][1], points2[index + 1][0], points2[index + 1][1]) <= limit) return true;
    }
    return false;
  }
  const margin = Math.min(tolerance, 6);
  return x >= element.x - margin && x <= element.x + element.w + margin && y >= element.y - margin && y <= element.y + element.h + margin;
}
function hitElement(elements, x, y, tolerance = 10) {
  for (let index = elements.length - 1; index >= 0; index -= 1) {
    if (containsPoint(elements[index], x, y, tolerance)) return elements[index];
  }
  return null;
}
function elementsIntersecting(elements, rect) {
  const left = Math.min(rect.x1, rect.x2);
  const right = Math.max(rect.x1, rect.x2);
  const top = Math.min(rect.y1, rect.y2);
  const bottom = Math.max(rect.y1, rect.y2);
  return elements.filter((element) => element.x <= right && element.x + element.w >= left && element.y <= bottom && element.y + element.h >= top).map((element) => element.id);
}
function resizeBox(original, handle, point2) {
  let left = original.x;
  let top = original.y;
  let right = original.x + original.w;
  let bottom = original.y + original.h;
  const minW = 8;
  const minH = 8;
  if (handle.includes("w")) left = clamp(point2.x, WORLD_MIN, right - minW);
  if (handle.includes("e")) right = clamp(point2.x, left + minW, WORLD_MAX);
  if (handle.includes("n")) top = clamp(point2.y, WORLD_MIN, bottom - minH);
  if (handle.includes("s")) bottom = clamp(point2.y, top + minH, WORLD_MAX);
  if (original.type === "figure") {
    const k = clamp(
      Math.min(
        /[ew]/.test(handle) ? (right - left) / original.w : Infinity,
        /[ns]/.test(handle) ? (bottom - top) / original.h : Infinity
      ),
      Math.max(minW / original.w, minH / original.h),
      Math.min(BOARD_WIDTH / original.w, BOARD_HEIGHT / original.h)
    );
    const w = original.w * k, h13 = original.h * k;
    return { x: handle.includes("w") ? right - w : left, y: handle.includes("n") ? bottom - h13 : top, w, h: h13 };
  }
  return { x: left, y: top, w: right - left, h: bottom - top };
}
function moveBox(original, dx, dy) {
  return {
    x: clamp(original.x + dx, WORLD_MIN, WORLD_MAX - original.w),
    y: clamp(original.y + dy, WORLD_MIN, WORLD_MAX - original.h)
  };
}
function draftConnector(type, from, to) {
  const minX = Math.min(from.x, to.x);
  const minY = Math.min(from.y, to.y);
  const rawW = Math.abs(to.x - from.x);
  const rawH = Math.abs(to.y - from.y);
  const x = rawW < 2 ? minX - 1 : minX;
  const y = rawH < 2 ? minY - 1 : minY;
  const w = Math.max(2, rawW);
  const h13 = Math.max(2, rawH);
  return {
    id: "draft",
    type,
    x,
    y,
    w,
    h: h13,
    text: "",
    color: "ink",
    fontSize: 22,
    align: "center",
    style: "solid",
    points: [(from.x - x) / w, (from.y - y) / h13, (to.x - x) / w, (to.y - y) / h13]
  };
}
function draftDraw(flatPoints, color) {
  const abs = [];
  for (let index = 0; index + 1 < flatPoints.length; index += 2) abs.push([flatPoints[index], flatPoints[index + 1]]);
  if (abs.length === 0) return null;
  const xs = abs.map((point2) => point2[0]);
  const ys = abs.map((point2) => point2[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const rawW = maxX - minX;
  const rawH = maxY - minY;
  const x = rawW < 2 ? minX - 1 : minX;
  const y = rawH < 2 ? minY - 1 : minY;
  const w = Math.max(2, rawW);
  const h13 = Math.max(2, rawH);
  const points2 = [];
  for (const [px, py] of abs) points2.push((px - x) / w, (py - y) / h13);
  return { id: "draft", type: "draw", x, y, w, h: h13, text: "", color, fontSize: 22, align: "left", style: "solid", points: points2 };
}

// client/src/space.js
function resizeView(view, before, after) {
  return {
    ...view,
    tx: view.tx + (after.width - before.width) / 2,
    ty: view.ty + (after.height - before.height) / 2
  };
}
function contentBounds(elements) {
  const list = Array.isArray(elements) ? elements : [];
  if (list.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const element of list) {
    minX = Math.min(minX, element.x);
    minY = Math.min(minY, element.y);
    maxX = Math.max(maxX, element.x + element.w);
    maxY = Math.max(maxY, element.y + element.h);
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}
function fallbackBounds() {
  return { x: 0, y: 0, w: BOARD_WIDTH, h: BOARD_HEIGHT };
}

// client/src/board-image.js
function boardImagePlan(board, view, mode, sent) {
  if (!board?.elements.length || mode === "off" || !view?.width || !view.height) return null;
  const left = view.cx - view.width / 2;
  const top = view.cy - view.height / 2;
  const elements = board.elements.filter((e) => e.x < left + view.width && e.x + e.w > left && e.y < top + view.height && e.y + e.h > top);
  if (!elements.length) return null;
  const signature = elements.filter((e) => e.createdBy === "user" || e.lesson?.edited).map((e) => e.id + ":" + e.updatedAt).join("|");
  if (mode !== "always" && (!signature || signature === sent)) return null;
  const bounds = contentBounds(elements);
  const x = Math.max(left, bounds.x - 36);
  const y = Math.max(top, bounds.y - 36);
  const w = Math.min(left + view.width, bounds.x + bounds.w + 36) - x;
  const h13 = Math.min(top + view.height, bounds.y + bounds.h + 36) - y;
  const scale = Math.min(3, 1536 / Math.max(w, h13));
  return { elements, signature, x, y, scale, width: Math.min(1536, Math.ceil(w * scale)), height: Math.min(1536, Math.ceil(h13 * scale)) };
}
function renderBoardImage(plan, revision) {
  const { width, height, x, y, scale } = plan;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const theme = readTheme(null);
  ctx.fillStyle = theme.paper;
  ctx.fillRect(0, 0, width, height);
  ctx.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
  for (const element of plan.elements) drawElement(ctx, element, theme);
  const previewUrl = canvas.toDataURL("image/png");
  if (!previewUrl.startsWith("data:image/png;base64,")) throw new Error("\u767D\u677F\u9644\u56FE\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u6216\u5207\u6362\u4E3A\u4E0D\u9644\u56FE\u3002");
  return { previewUrl, name: "whiteboard-r" + revision + ".png", width, height };
}

// client/src/activity.js
function activityAfterLive(activity, previous, live) {
  if (!activity) return null;
  const newTurn = activity.runId != null && live.runId != null && live.runId !== activity.runId;
  const stopped = live.paused || live.question || live.phase === "error";
  if (activity.stage === "active") {
    if (!live.running || stopped || newTurn) return null;
    return activity;
  }
  const echoed = live.lastUserMessage === activity.text;
  if (live.running && !stopped) {
    if (activity.mode === "steer" && !newTurn && !echoed && previous?.running) return activity;
    return { ...activity, runId: live.runId, stage: "active" };
  }
  if (newTurn && (stopped || live.phase === "done")) return null;
  return activity;
}
function activityPhase(activity, live, running, liveError, interrupting, delayed = false) {
  if (!activity) return null;
  if (interrupting) return "pausing";
  if (activity.stage === "sending") return delayed ? "slowSend" : "sending";
  if (liveError) return "reconnecting";
  if (activity.stage === "waiting") {
    if (running && activity.mode !== "steer") return "thinking";
    if (delayed) return "slowWait";
    return activity.mode === "steer" ? "steered" : "waiting";
  }
  if (live?.preview) return "drawing";
  if (live?.tool?.action === "preparing") return "preparing";
  if (live?.draftSay || live?.phase === "explaining") return "replying";
  if (live?.phase === "drawing") return "drawing";
  if (live?.phase === "done") return "finishing";
  return "thinking";
}
function elapsedLabel(ms) {
  const seconds = Math.max(0, Math.floor(ms / 1e3));
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

// client/src/runtime.js
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error ?? "Error");
}
function delay(ms, signal) {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    const timer = setTimeout(done, ms);
    function done() {
      clearTimeout(timer);
      signal?.removeEventListener?.("abort", done);
      resolve();
    }
    signal?.addEventListener?.("abort", done, { once: true });
  });
}
var WhiteboardClient = class {
  constructor({ sessionId, rpcCall, openVoiceSocket, fallbackError, sendPrompt }) {
    this.sessionId = sessionId;
    this.rpcCall = rpcCall;
    this.openVoiceSocket = openVoiceSocket;
    this.sendPrompt = sendPrompt;
    this.fallbackError = fallbackError;
    this.state = {
      board: null,
      imageMode: "auto",
      live: null,
      liveError: null,
      activity: null,
      loading: true,
      error: null,
      syncing: false,
      interrupting: false,
      open: false,
      agentUnread: false,
      lastError: null
    };
    this.listeners = /* @__PURE__ */ new Set();
    this.refs = 0;
    this.abort = null;
    this.loopPromise = null;
    this.livePromise = null;
    this.loopToken = null;
    this.pendingMutations = 0;
    this.pendingWrites = /* @__PURE__ */ new Set();
    this.nextActivityId = 0;
    this.getSnapshot = this.getSnapshot.bind(this);
    this.subscribe = this.subscribe.bind(this);
  }
  getSnapshot() {
    return this.state;
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  _set(patch) {
    this.state = { ...this.state, ...patch };
    for (const listener of [...this.listeners]) {
      try {
        listener();
      } catch {
      }
    }
  }
  async _call(endpoint, payload, signal) {
    const result = await this.rpcCall(endpoint, payload, signal);
    if (!result || result.ok !== true) {
      const error = new Error(result?.error?.message || this.fallbackError);
      error.code = result?.error?.code;
      throw error;
    }
    return result.value;
  }
  retain() {
    this.refs += 1;
    if (this.refs === 1) this.startSync();
  }
  release() {
    this.refs = Math.max(0, this.refs - 1);
    if (this.refs === 0) this.stopSync();
  }
  startSync() {
    if (this.loopPromise) return;
    const abort = new AbortController();
    const token = {};
    this.abort = abort;
    this.loopToken = token;
    this.loopPromise = this._loop(abort.signal, token).finally(() => {
      if (this.loopToken === token) {
        this.loopPromise = null;
        this.abort = null;
        this.loopToken = null;
      }
    });
    this.livePromise = this._liveLoop(abort.signal, token).finally(() => {
      if (this.loopToken === token) this.livePromise = null;
    });
  }
  stopSync() {
    this.loopToken = null;
    this.abort?.abort();
    this.abort = null;
    this.loopPromise = null;
    this.livePromise = null;
  }
  retry() {
    this.stopSync();
    this._set({ loading: this.state.board === null, error: null });
    this.startSync();
  }
  async _loop(signal, token) {
    let since = null;
    while (!signal.aborted && this.loopToken === token) {
      try {
        const endpoint = since === null ? "state" : "wait";
        const payload = since === null ? { sessionId: this.sessionId } : { sessionId: this.sessionId, since };
        const value = await this._call(endpoint, payload, signal);
        if (signal.aborted || this.loopToken !== token) break;
        const board = value?.board ?? value;
        if (!board || !Number.isInteger(board.revision)) throw new Error(this.fallbackError);
        const advanced = since === null || board.revision > since;
        const current = this.state.board;
        if (!current || board.revision >= current.revision) {
          const changed = current && board.revision > current.revision;
          this._set({
            board,
            loading: false,
            error: null,
            ...changed ? { agentUnread: !this.state.open && board.lastActor === "agent" } : {}
          });
        }
        since = Math.max(board.revision, since ?? -1);
        if (!advanced) await delay(180, signal);
      } catch (error) {
        if (signal.aborted || this.loopToken !== token) break;
        this._set({ loading: false, error: errorMessage(error) });
        since = null;
        await delay(1200, signal);
      }
    }
  }
  mutate(ops, options) {
    const write = this._mutate(ops, options);
    this.pendingWrites.add(write);
    const remove = () => this.pendingWrites.delete(write);
    write.then(remove, remove);
    return write;
  }
  async _mutate(ops, { lenient = false } = {}) {
    this.pendingMutations += 1;
    this._set({ syncing: true, lastError: null });
    try {
      const board = await this._call("mutate", { sessionId: this.sessionId, ops, lenient });
      if (board && Number.isInteger(board.revision) && (!this.state.board || board.revision >= this.state.board.revision)) {
        this._set({
          board,
          loading: false,
          error: null,
          ...board.lastActor === "user" ? { agentUnread: false } : {}
        });
      }
      return board;
    } catch (error) {
      this._set({ lastError: errorMessage(error) });
      throw error;
    } finally {
      this.pendingMutations = Math.max(0, this.pendingMutations - 1);
      this._set({ syncing: this.pendingMutations > 0 });
    }
  }
  /** Poll the ephemeral live-classroom feed: current step, narration, draft and public replies. */
  async _liveLoop(signal, token) {
    let since = null;
    while (!signal.aborted && this.loopToken === token) {
      try {
        const endpoint = since === null ? "live.get" : "live.wait";
        const payload = since === null ? { sessionId: this.sessionId } : { sessionId: this.sessionId, since };
        payload.open = this.state.open;
        const requestedAt = Date.now();
        const live = await this._call(endpoint, payload, signal);
        if (signal.aborted || this.loopToken !== token) break;
        if (!live || !Number.isInteger(live.revision)) throw new Error(this.fallbackError);
        const advanced = since === null || live.revision !== since;
        if (this.state.live?.running && !live.running) {
          this.boardPrompt = null;
          if (this.state.fastTurn) this._set({ fastTurn: false });
        }
        if (advanced || this.state.liveError) {
          const activity = activityAfterLive(this.state.activity, this.state.live, live);
          this._set({ live, liveError: null, activity });
        }
        since = live.revision;
        if (!advanced && Date.now() - requestedAt < 150) await delay(160, signal);
      } catch (error) {
        if (signal.aborted || this.loopToken !== token) break;
        this._set({ liveError: errorMessage(error) });
        since = null;
        await delay(1200, signal);
      }
    }
  }
  canPreempt() {
    const { live } = this.state;
    return Boolean(live?.running && live.streaming && this.boardPrompt && this.boardPrompt === live.lastUserMessage);
  }
  // The Session can finish before a disconnected live feed catches up.
  // A steer may first end the previous turn, so wait for its own live echo.
  observeSession(running) {
    const { activity, live, liveError } = this.state;
    if (running === true) {
      this.sessionActivityId = activity?.mode === "queue" ? activity.id : null;
    } else if (running === false && this.sessionActivityId != null) {
      if (activity?.id === this.sessionActivityId && (!live?.running || liveError)) {
        this._set({ activity: null });
      }
      this.sessionActivityId = null;
    }
  }
  setQuickStart(model) {
    this._set({ quickStart: model });
  }
  setImageMode(imageMode) {
    this._set({ imageMode });
  }
  /**
   * Send text through the same Session input path as the main composer.
   * `steer` interrupts the running turn at its next step boundary; `queue`
   * starts or appends a normal turn when the Agent is idle.
   */
  async sendMessage(text, mode = "queue") {
    if (typeof this.sendPrompt !== "function") throw new Error("\u5F53\u524D\u4F1A\u8BDD\u5C1A\u672A\u51C6\u5907\u597D\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    const timing = {
      start: performance.now(),
      revision: this.state.board?.revision,
      preview: this.state.live?.preview?.callId,
      previous: new Map(this.state.board?.elements.map((e) => [e.id, e.updatedAt]))
    };
    this.timing = timing;
    const activity = {
      id: ++this.nextActivityId,
      start: timing.start,
      text: text.trim().replace(/\r\n/g, "\n").slice(0, 280),
      mode,
      stage: "sending",
      runId: this.state.live?.runId
    };
    this._set({ firstInkMs: null, activity });
    const failed = () => {
      if (this.timing === timing) this.timing = null;
      if (this.state.activity?.id === activity.id) this._set({ activity: null });
    };
    let armed = false;
    try {
      if (this.pendingWrites.size) await Promise.all(this.pendingWrites);
      const { board, imageMode } = this.state;
      const plan = boardImagePlan(board, this.boardView, imageMode, this.sentInk);
      if (plan && typeof requestAnimationFrame === "function") {
        await new Promise((resolve) => {
          const fallback = setTimeout(resolve, 80);
          requestAnimationFrame(() => {
            clearTimeout(fallback);
            setTimeout(resolve, 0);
          });
        });
      }
      const image = plan ? renderBoardImage(plan, board.revision) : null;
      const preempt = mode === "steer" && this.canPreempt();
      const quick = this.state.quickStart;
      if (quick && (mode === "queue" || preempt)) {
        await this._call("effort.once", { sessionId: this.sessionId, provider: quick.provider, model: quick.model, text, preempt });
        armed = true;
      }
      const result = await this.sendPrompt(text, mode, image, preempt);
      if (result?.ok && quick) {
        armed = false;
        this._set({ quickStart: null, fastTurn: true });
      }
      if (result?.ok && this.state.activity?.id === activity.id) {
        this.boardPrompt = activity.text;
        if (this.state.activity === activity) this._set({ activity: { ...activity, stage: "waiting" } });
      }
      if (result?.ok && imageMode !== "off") this.sentInk = plan?.signature ?? this.sentInk;
      if (!result?.ok) failed();
      return result;
    } catch (error) {
      failed();
      throw error;
    } finally {
      if (armed) await this._call("effort.disarm", { sessionId: this.sessionId }).catch(() => {
      });
    }
  }
  /** Measure on the rendering clock, excluding status changes and existing ink. */
  painted(element, draft) {
    const timing = this.timing;
    if (!timing || element.createdBy !== "agent") return;
    if (draft ? this.state.live?.preview?.callId === timing.preview : this.state.board?.lastActor !== "agent" || this.state.board.revision === timing.revision || timing.previous.get(element.id) === element.updatedAt) return;
    const firstInkMs = Math.round(performance.now() - timing.start);
    this.timing = null;
    this._set({ firstInkMs });
  }
  /** Ask the Host to cancel the running turn while keeping pending inbox input. */
  async interrupt() {
    if (this.state.interrupting) return this.state.live;
    this._set({ interrupting: true });
    try {
      const live = await this._call("interrupt", { sessionId: this.sessionId });
      if (live && Number.isInteger(live.revision)) {
        const current = this.state.live;
        if (!current || live.revision >= current.revision) this._set({ live, activity: null });
      }
      return live;
    } finally {
      this._set({ interrupting: false });
    }
  }
  async call(endpoint, payload, signal) {
    return await this._call(endpoint, payload, signal);
  }
  openVoice() {
    return this.openVoiceSocket();
  }
  setOpen(open) {
    if (!open) this.timing = null;
    void this._call("live.watch", { sessionId: this.sessionId, open }).catch(() => {
    });
    this._set(open === true ? { open: true, agentUnread: false } : { open: false });
  }
  clearLastError() {
    if (this.state.lastError !== null) this._set({ lastError: null });
  }
};

// client/src/WhiteboardCard.jsx
var import_react11 = require("react");
var import_client = require("@deepseek-ai/dsh-client-ui-primitives/client");

// client/src/icons.jsx
var import_react = require("react");
var P = {
  select: /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M5.5 3.5 18.5 11l-5.4 1.7L15.6 20l-2.4 1.1-2.5-7.2-4.5 3.6L5.5 3.5Z" }),
  hand: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M8.5 11V5.8a1.4 1.4 0 0 1 2.8 0V10" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M11.3 10V4.6a1.4 1.4 0 0 1 2.8 0V10" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M14.1 10V5.6a1.4 1.4 0 0 1 2.8 0v6.9c0 4-2.6 6.5-5.9 6.5-2.7 0-4.3-1.3-5.8-3.7l-2-3.6a1.5 1.5 0 0 1 2.4-1.7l1.7 1.7V9.5a1.4 1.4 0 0 1 2.8 0V12" })),
  text: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M5 6V4h14v2M12 4v16M8.5 20h7" })),
  sticky: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M5 4h14v10l-5 6H5V4Z" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M14 20v-6h5" })),
  rect: /* @__PURE__ */ (0, import_react.createElement)("rect", { x: "3.5", y: "5", width: "17", height: "14", rx: "2.5" }),
  ellipse: /* @__PURE__ */ (0, import_react.createElement)("ellipse", { cx: "12", cy: "12", rx: "8.5", ry: "6.8" }),
  diamond: /* @__PURE__ */ (0, import_react.createElement)("path", { d: "m12 3 9 9-9 9-9-9 9-9Z" }),
  arrow: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M4 18 19 5" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M12.5 5H19v6.5" })),
  line: /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M4.5 18.5 19.5 5.5" }),
  pen: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "m4 20 4.2-1 10.5-10.5a2.2 2.2 0 0 0-3.1-3.1L5 15.9 4 20Z" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "m14 6.5 3.5 3.5" })),
  eraser: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "m8.2 19-4.3-4.3a1.5 1.5 0 0 1 0-2.1l8-8a1.5 1.5 0 0 1 2.1 0l4.6 4.6a1.5 1.5 0 0 1 0 2.1L13.5 19" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M10.5 8.5 15.5 13.5M8.2 19H20" })),
  undo: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M8 5 3.5 9.5 8 14" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M3.5 9.5H14a6 6 0 0 1 0 12h-2" })),
  redo: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "m16 5 4.5 4.5L16 14" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M20.5 9.5H10a6 6 0 0 0 0 12h2" })),
  close: /* @__PURE__ */ (0, import_react.createElement)("path", { d: "m6 6 12 12M18 6 6 18" }),
  expand: /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" }),
  shrink: /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5" }),
  settings: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("circle", { cx: "12", cy: "12", r: "3" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.2 3h-4.4l-.4 2.7a7 7 0 0 0-2 1.2L5 5.9 3 9.3l2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.7h4.4l.4-2.7a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z" })),
  mic: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("rect", { x: "9", y: "3", width: "6", height: "12", rx: "3" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7" })),
  stop: /* @__PURE__ */ (0, import_react.createElement)("rect", { x: "6.5", y: "6.5", width: "11", height: "11", rx: "2.5" }),
  plus: /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M12 5v14M5 12h14" }),
  minus: /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M5 12h14" }),
  fit: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" }), /* @__PURE__ */ (0, import_react.createElement)("rect", { x: "8", y: "8", width: "8", height: "8", rx: "1.5" })),
  trash: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M4 7h16M9 7V4h6v3M6.5 7l.8 12h9.4l.8-12M10 11v5M14 11v5" })),
  send: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "m21 3-7.2 18-4-7.8L3 9.2 21 3Z" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M9.8 13.2 21 3" })),
  check: /* @__PURE__ */ (0, import_react.createElement)("path", { d: "m5 12.5 4.3 4.3L19 6.8" }),
  download: /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M12 3.5v11m-4.5-4.4 4.5 4.5 4.5-4.5M4 15v3.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V15" }),
  chevron: /* @__PURE__ */ (0, import_react.createElement)("path", { d: "m9 5 7 7-7 7" }),
  sparkle: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M12 3.5 13.7 8.3 18.5 10 13.7 11.7 12 16.5 10.3 11.7 5.5 10 10.3 8.3 12 3.5Z" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "m18.5 16 .7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z" })),
  wave: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" })),
  volume: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M4 10v4h3.5l4.5 4V6l-4.5 4H4Z" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" })),
  lock: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("rect", { x: "5", y: "10.5", width: "14", height: "10", rx: "2.5" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" })),
  memory: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M6.5 4.5h11A1.5 1.5 0 0 1 19 6v13.5l-6.5-3.5-6.5 3.5V6a1.5 1.5 0 0 1 1.5-1.5Z" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M8.5 9h7M8.5 12.5h4.5" })),
  copy: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("rect", { x: "8.5", y: "8.5", width: "11", height: "11", rx: "2" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5" })),
  board: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("rect", { x: "3.5", y: "4.5", width: "17", height: "14", rx: "3" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "M7.5 9h5M7.5 13h2.5" }), /* @__PURE__ */ (0, import_react.createElement)("path", { d: "m13 14 4.5-4.5" })),
  more: /* @__PURE__ */ (0, import_react.createElement)(import_react.Fragment, null, /* @__PURE__ */ (0, import_react.createElement)("circle", { cx: "5", cy: "12", r: "1", fill: "currentColor", stroke: "none" }), /* @__PURE__ */ (0, import_react.createElement)("circle", { cx: "12", cy: "12", r: "1", fill: "currentColor", stroke: "none" }), /* @__PURE__ */ (0, import_react.createElement)("circle", { cx: "19", cy: "12", r: "1", fill: "currentColor", stroke: "none" }))
};
function Icon({ name, size = 18, strokeWidth = 1.8 }) {
  return /* @__PURE__ */ (0, import_react.createElement)(
    "svg",
    {
      className: `dsh-wb-icon dsh-wb-icon-${name}`,
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      focusable: "false"
    },
    P[name] ?? P.board
  );
}

// client/src/MiniPreview.jsx
var import_react2 = require("react");
function strokeOf(color) {
  return color === "ink" ? "var(--dsw-alias-label-primary, #334155)" : PALETTE[color]?.hex ?? PALETTE.blue.hex;
}
function textOf(color) {
  return color === "ink" ? "var(--dsw-alias-label-primary, #334155)" : PALETTE[color]?.text ?? PALETTE.blue.text;
}
function pointsPath(element) {
  const values = element.points?.length ? element.points : [0, 1, 1, 0];
  const parts = [];
  for (let index = 0; index + 1 < values.length; index += 2) {
    const x = element.x + element.w * values[index];
    const y = element.y + element.h * values[index + 1];
    parts.push(`${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return parts.join(" ");
}
function shortLines(text, first = 10, second = 8) {
  const cleaned = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  if (cleaned.length <= first) return [cleaned];
  return [cleaned.slice(0, first), cleaned.length > first ? `${cleaned.slice(first, first + second)}${cleaned.length > first + second ? "\u2026" : ""}` : ""];
}
function PreviewText({ element, color, fill, size = 30, anchor = "start", x, y }) {
  const lines = shortLines(element.text, 12, 10);
  return lines.map((line, index) => /* @__PURE__ */ (0, import_react2.createElement)(
    "text",
    {
      key: `${element.id}-t${index}`,
      x,
      y: y + index * size * 1.35,
      fill,
      fontSize: size,
      fontWeight: "600",
      textAnchor: anchor,
      fontFamily: "PingFang SC, Microsoft YaHei, system-ui, sans-serif"
    },
    line
  ));
}
function previewParts(element) {
  if (!element.scene) return [element];
  const { width, height, parts } = element.scene;
  const k = Math.min(element.w / width, element.h / height);
  return parts.filter((part) => part.weight !== 1).map((part, i) => ({
    ...part,
    id: element.id + ":" + i,
    x: element.x + part.x * k,
    y: element.y + part.y * k,
    w: part.w * k,
    h: part.h * k,
    fontSize: part.fontSize * k
  }));
}
function MiniPreview({ board }) {
  const elements = Array.isArray(board?.elements) ? board.elements.slice(-80) : [];
  const bounds = contentBounds(elements) ?? fallbackBounds();
  const pad = 80;
  const viewX = Math.floor(bounds.x - pad);
  const viewY = Math.floor(bounds.y - pad);
  const viewW = Math.ceil(bounds.w + pad * 2);
  const viewH = Math.ceil(bounds.h + pad * 2);
  return /* @__PURE__ */ (0, import_react2.createElement)("svg", { className: "dsh-wb-preview", viewBox: `${viewX} ${viewY} ${viewW} ${viewH}`, preserveAspectRatio: "xMidYMid meet", "aria-hidden": "true" }, /* @__PURE__ */ (0, import_react2.createElement)("defs", null, /* @__PURE__ */ (0, import_react2.createElement)("pattern", { id: "dsh-wb-mini-grid", width: "64", height: "64", patternUnits: "userSpaceOnUse" }, /* @__PURE__ */ (0, import_react2.createElement)("circle", { cx: "4", cy: "4", r: "2.2", fill: "var(--dsw-alias-border-l2, #cbd5e1)", opacity: ".42" }))), /* @__PURE__ */ (0, import_react2.createElement)("rect", { x: viewX, y: viewY, width: viewW, height: viewH, rx: "32", fill: "var(--dsw-alias-bg-layer-2, #f8fafc)" }), /* @__PURE__ */ (0, import_react2.createElement)("rect", { x: viewX, y: viewY, width: viewW, height: viewH, rx: "32", fill: "url(#dsh-wb-mini-grid)" }), elements.flatMap(previewParts).map((element) => {
    const stroke = strokeOf(element.color);
    const soft = PALETTE[element.color]?.soft ?? PALETTE.blue.soft;
    const sticky = PALETTE[element.color]?.sticky ?? PALETTE.amber.sticky;
    if (element.type === "text") {
      return /* @__PURE__ */ (0, import_react2.createElement)(
        PreviewText,
        {
          key: element.id,
          element,
          color: element.color,
          fill: textOf(element.color),
          size: element.fontSize || 28,
          x: element.x,
          y: element.y + (element.fontSize || 28)
        }
      );
    }
    if (element.type === "sticky") {
      return /* @__PURE__ */ (0, import_react2.createElement)("g", { key: element.id }, /* @__PURE__ */ (0, import_react2.createElement)("rect", { x: element.x, y: element.y, width: element.w, height: element.h, rx: "18", fill: sticky }), /* @__PURE__ */ (0, import_react2.createElement)(PreviewText, { element, color: element.color, fill: "#243041", size: element.fontSize || 24, x: element.x + 16, y: element.y + 52 }));
    }
    if (element.type === "rect") {
      return /* @__PURE__ */ (0, import_react2.createElement)("g", { key: element.id }, /* @__PURE__ */ (0, import_react2.createElement)("rect", { x: element.x, y: element.y, width: element.w, height: element.h, rx: "20", fill: soft, fillOpacity: ".62", stroke, strokeWidth: "8" }), /* @__PURE__ */ (0, import_react2.createElement)(PreviewText, { element, color: element.color, fill: textOf(element.color), size: element.fontSize || 22, anchor: "middle", x: element.x + element.w / 2, y: element.y + element.h / 2 + 8 }));
    }
    if (element.type === "ellipse") {
      return /* @__PURE__ */ (0, import_react2.createElement)("g", { key: element.id }, /* @__PURE__ */ (0, import_react2.createElement)("ellipse", { cx: element.x + element.w / 2, cy: element.y + element.h / 2, rx: element.w / 2, ry: element.h / 2, fill: element.outline ? "none" : soft, fillOpacity: ".62", stroke, strokeWidth: "8" }), /* @__PURE__ */ (0, import_react2.createElement)(PreviewText, { element, color: element.color, fill: textOf(element.color), size: element.fontSize || 22, anchor: "middle", x: element.x + element.w / 2, y: element.y + element.h / 2 + 8 }));
    }
    if (element.type === "diamond") {
      return /* @__PURE__ */ (0, import_react2.createElement)("g", { key: element.id }, /* @__PURE__ */ (0, import_react2.createElement)("path", { d: `M${element.x + element.w / 2} ${element.y} L${element.x + element.w} ${element.y + element.h / 2} L${element.x + element.w / 2} ${element.y + element.h} L${element.x} ${element.y + element.h / 2} Z`, fill: soft, fillOpacity: ".62", stroke, strokeWidth: "8", strokeLinejoin: "round" }), /* @__PURE__ */ (0, import_react2.createElement)(PreviewText, { element, color: element.color, fill: textOf(element.color), size: element.fontSize || 22, anchor: "middle", x: element.x + element.w / 2, y: element.y + element.h / 2 + 8 }));
    }
    if (element.type === "line" || element.type === "arrow" || element.type === "draw") {
      return /* @__PURE__ */ (0, import_react2.createElement)(
        "path",
        {
          key: element.id,
          d: pointsPath(element),
          fill: "none",
          stroke,
          strokeWidth: element.type === "draw" ? 10 : 12,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          strokeDasharray: element.style === "dashed" ? "24 18" : void 0
        }
      );
    }
    return null;
  }));
}

// client/src/WhiteboardOverlay.jsx
var import_react10 = require("react");
var import_react_dom = require("react-dom");

// client/src/BoardExport.jsx
var import_react3 = require("react");

// client/src/board-export.js
var DPI = 300;
var MARGIN_MM = 10;
var points = (mm) => Number((mm * 72 / 25.4).toFixed(4));
function exportBounds(elements, measure) {
  const visible = elements.filter((e) => e.type !== "text" || e.text?.trim());
  const boxes = visible.map((e) => measure && e.type === "text" && !e.lesson ? printedTextBounds(measure, e) : e);
  const box = contentBounds(boxes.length ? boxes : elements);
  if (!box) return null;
  const pad = elements.some((e) => e.type === "arrow") ? 16 : 5;
  return { x: box.x - pad, y: box.y - pad, w: box.w + pad * 2, h: box.h + pad * 2 };
}
function cropBounds(source, a, b) {
  const edge = (value) => Math.max(0, Math.min(1, value));
  const x = Math.min(edge(a.x), edge(b.x));
  const y = Math.min(edge(a.y), edge(b.y));
  const w = Math.max(edge(a.x), edge(b.x)) - x;
  const h13 = Math.max(edge(a.y), edge(b.y)) - y;
  if (!(w > 0 && h13 > 0)) return null;
  return { x: source.x + x * source.w, y: source.y + y * source.h, w: w * source.w, h: h13 * source.h };
}
function exportPlan(box, direction = "auto") {
  const landscape = direction === "auto" ? box.w > box.h : direction === "landscape";
  const pageW = landscape ? 297 : 210;
  const pageH = landscape ? 210 : 297;
  const mmPerUnit = Math.min((pageW - 2 * MARGIN_MM) / box.w, (pageH - 2 * MARGIN_MM) / box.h);
  const w = box.w * mmPerUnit;
  const h13 = box.h * mmPerUnit;
  return {
    landscape,
    pageW,
    pageH,
    w,
    h: h13,
    width: Math.max(1, Math.round(w * DPI / 25.4)),
    height: Math.max(1, Math.round(h13 * DPI / 25.4))
  };
}
function paintExport(canvas, elements, box, { width, height }) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
  const theme = readTheme(null);
  ctx.fillStyle = theme.paper;
  ctx.fillRect(0, 0, width, height);
  const sx = width / box.w;
  const sy = height / box.h;
  ctx.setTransform(sx, 0, 0, sy, -box.x * sx, -box.y * sy);
  for (const e of elements) {
    if (e.x + e.w + 16 < box.x || e.y + e.h + 16 < box.y || e.x - 16 > box.x + box.w || e.y - 16 > box.y + box.h) continue;
    drawElement(ctx, e, theme, { printing: true });
  }
}
function* pixelStrips(canvas) {
  const { width, height } = canvas;
  const ctx = canvas.getContext("2d");
  for (let y = 0; y < height; y += 128) {
    yield ctx.getImageData(0, y, width, Math.min(128, height - y)).data;
  }
}
function hasInk(canvas) {
  for (const data of pixelStrips(canvas)) {
    if (new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4).some((pixel) => pixel !== 4294967295)) return true;
  }
  return false;
}
async function compressedPixels(canvas) {
  const compressor = new CompressionStream("deflate");
  const writer = compressor.writable.getWriter();
  const result = new Response(compressor.readable).blob();
  for (const data of pixelStrips(canvas)) {
    let offset = 0;
    for (let i = 0; i < data.length; i += 4) {
      data[offset++] = data[i];
      data[offset++] = data[i + 1];
      data[offset++] = data[i + 2];
    }
    await writer.write(data.subarray(0, offset));
  }
  await writer.close();
  return result;
}
async function a4Pdf(canvas, plan) {
  const image = await compressedPixels(canvas);
  const { pageW, pageH, w, h: h13 } = plan;
  const stream = `q
${points(w)} 0 0 ${points(h13)} ${points((pageW - w) / 2)} ${points((pageH - h13) / 2)} cm
/Board Do
Q
`;
  const parts = ["%PDF-1.4\n", new Uint8Array([37, 226, 227, 207, 211, 10])];
  let length = parts[0].length + parts[1].length;
  const offsets = [];
  function object(...body) {
    offsets.push(length);
    for (const part of [`${offsets.length} 0 obj
`, ...body, "\nendobj\n"]) {
      parts.push(part);
      length += typeof part === "string" ? part.length : part.size;
    }
  }
  object("<< /Type /Catalog /Pages 2 0 R >>");
  object("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${points(pageW)} ${points(pageH)}] /Resources << /XObject << /Board 4 0 R >> >> /Contents 5 0 R >>`);
  object(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${image.size} >>
stream
`, image, "\nendstream");
  object(`<< /Length ${stream.length} >>
stream
${stream}endstream`);
  const size = offsets.length + 1;
  parts.push(`xref
0 ${size}
0000000000 65535 f\r
`);
  for (const offset of offsets) parts.push(`${String(offset).padStart(10, "0")} 00000 n\r
`);
  parts.push(`trailer
<< /Size ${size} /Root 1 0 R >>
startxref
${length}
%%EOF
`);
  return new Blob(parts, { type: "application/pdf" });
}
async function downloadExport(canvas, plan, format, name, fileActions) {
  const blob = format === "pdf" ? await a4Pdf(canvas, plan) : await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Image encoding failed");
  const url = URL.createObjectURL(blob);
  if (fileActions?.save) {
    try {
      return await fileActions.save({ url, name, mediaType: blob.type, read: async () => blob }, "download");
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 6e4);
  return { status: "requested" };
}

// client/src/BoardExport.jsx
function fitContent(elements) {
  return exportBounds(elements, document.createElement("canvas").getContext("2d"));
}
function point(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  return {
    x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
    y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
  };
}
function CropView({ board, view, t, onCrop, onCancel }) {
  const canvas = (0, import_react3.useRef)(null);
  const [whole, setWhole] = (0, import_react3.useState)(!view?.width);
  const [drag, setDrag] = (0, import_react3.useState)(null);
  const source = (0, import_react3.useMemo)(() => whole ? fitContent(board.elements) : {
    x: view.cx - view.width / 2,
    y: view.cy - view.height / 2,
    w: view.width,
    h: view.height
  }, [whole, board, view]);
  (0, import_react3.useLayoutEffect)(() => {
    const scale = 2400 / Math.max(source.w, source.h);
    paintExport(canvas.current, board.elements, source, {
      width: Math.max(1, Math.round(source.w * scale)),
      height: Math.max(1, Math.round(source.h * scale))
    });
  }, [source, board]);
  const rect = drag && cropBounds({ x: 0, y: 0, w: 100, h: 100 }, drag.start, drag.end);
  const finish = (event) => {
    if (drag?.id !== event.pointerId) return;
    const end = point(event);
    setDrag(null);
    const bounds = event.currentTarget.getBoundingClientRect();
    if (Math.abs(end.x - drag.start.x) * bounds.width < 4 || Math.abs(end.y - drag.start.y) * bounds.height < 4) return;
    onCrop(cropBounds(source, drag.start, end));
  };
  return /* @__PURE__ */ (0, import_react3.createElement)("div", { className: "dsh-wb-crop-view" }, /* @__PURE__ */ (0, import_react3.createElement)("div", { className: "dsh-wb-export-stage" }, /* @__PURE__ */ (0, import_react3.createElement)(
    "div",
    {
      className: "dsh-wb-crop-surface",
      style: { "--ratio": source.w / source.h },
      onPointerDown: (event) => {
        if (drag || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        const start = point(event);
        setDrag({ id: event.pointerId, start, end: start });
      },
      onPointerMove: (event) => {
        if (drag?.id === event.pointerId) setDrag({ ...drag, end: point(event) });
      },
      onPointerUp: finish,
      onLostPointerCapture: () => setDrag(null)
    },
    /* @__PURE__ */ (0, import_react3.createElement)("canvas", { ref: canvas, "aria-label": t("export.drag") }),
    rect && /* @__PURE__ */ (0, import_react3.createElement)("span", { style: { left: rect.x + "%", top: rect.y + "%", width: rect.w + "%", height: rect.h + "%" } })
  )), /* @__PURE__ */ (0, import_react3.createElement)("div", { className: "dsh-wb-crop-tools" }, /* @__PURE__ */ (0, import_react3.createElement)("span", null, t("export.drag")), view?.width > 0 && /* @__PURE__ */ (0, import_react3.createElement)("button", { type: "button", onClick: () => setWhole(!whole) }, t(whole ? "export.view" : "export.overview")), /* @__PURE__ */ (0, import_react3.createElement)("button", { type: "button", onClick: onCancel }, t("export.back"))));
}
function BoardExport({ board, selection, view, fileActions, t, onClose }) {
  const dialog = (0, import_react3.useRef)(null);
  const canvas = (0, import_react3.useRef)(null);
  const selected = (0, import_react3.useMemo)(() => board.elements.filter((e) => selection.includes(e.id)), [board, selection]);
  const [scope, setScope] = (0, import_react3.useState)(selected.length ? "selected" : "all");
  const [direction, setDirection] = (0, import_react3.useState)("auto");
  const [cropping, setCropping] = (0, import_react3.useState)(false);
  const [crop, setCrop] = (0, import_react3.useState)(null);
  const [empty, setEmpty] = (0, import_react3.useState)(false);
  const [busy, setBusy] = (0, import_react3.useState)(false);
  const [message, setMessage] = (0, import_react3.useState)("");
  const elements = scope === "selected" ? selected : board.elements;
  const box = (0, import_react3.useMemo)(() => scope === "crop" ? crop : fitContent(elements), [scope, crop, elements]);
  const plan = (0, import_react3.useMemo)(() => exportPlan(box, direction), [box, direction]);
  (0, import_react3.useLayoutEffect)(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  (0, import_react3.useLayoutEffect)(() => {
    if (cropping) return;
    const page = canvas.current;
    paintExport(page, elements, box, plan);
    setEmpty(!hasInk(page));
    setMessage("");
  }, [cropping, elements, box, plan]);
  async function save(format) {
    setBusy(true);
    setMessage("");
    try {
      const name = (board.title || "Whiteboard").replace(/[\\/:*?"><|\u0000-\u001f]/g, "-").slice(0, 60);
      const filename = name + "-r" + board.revision + (format === "pdf" ? "-A4.pdf" : ".png");
      const result = await downloadExport(canvas.current, plan, format, filename, fileActions);
      if (result.status === "saved") setMessage(t("export.saved").replace("{path}", result.path));
      if (result.status === "requested") setMessage(t("export.requested"));
    } catch {
      setMessage(t("export.failed"));
    } finally {
      setBusy(false);
    }
  }
  return /* @__PURE__ */ (0, import_react3.createElement)(
    "dialog",
    {
      ref: dialog,
      className: "dsh-wb-export",
      "aria-label": t("export.title"),
      onCancel: (event) => {
        event.preventDefault();
        if (cropping) setCropping(false);
        else onClose();
      }
    },
    /* @__PURE__ */ (0, import_react3.createElement)("header", null, /* @__PURE__ */ (0, import_react3.createElement)("strong", null, t(cropping ? "export.crop" : "export.title")), /* @__PURE__ */ (0, import_react3.createElement)("button", { type: "button", className: "dsh-wb-icon-btn", "aria-label": t("board.dismiss"), onClick: onClose }, /* @__PURE__ */ (0, import_react3.createElement)(Icon, { name: "close", size: 18 }))),
    cropping ? /* @__PURE__ */ (0, import_react3.createElement)(
      CropView,
      {
        board,
        view,
        t,
        onCancel: () => setCropping(false),
        onCrop: (area) => {
          setCrop(area);
          setScope("crop");
          setCropping(false);
        }
      }
    ) : /* @__PURE__ */ (0, import_react3.createElement)("div", { className: "dsh-wb-export-layout" }, /* @__PURE__ */ (0, import_react3.createElement)("div", { className: "dsh-wb-export-preview" }, /* @__PURE__ */ (0, import_react3.createElement)("div", { className: "dsh-wb-export-stage" }, /* @__PURE__ */ (0, import_react3.createElement)("div", { className: "dsh-wb-export-paper", style: { "--ratio": plan.pageW / plan.pageH } }, /* @__PURE__ */ (0, import_react3.createElement)(
      "canvas",
      {
        ref: canvas,
        "aria-label": t("export.preview"),
        style: { width: 100 * plan.w / plan.pageW + "%", height: 100 * plan.h / plan.pageH + "%" }
      }
    ))), /* @__PURE__ */ (0, import_react3.createElement)("span", null, t("export.preview"), " \xB7 ", plan.pageW, " \xD7 ", plan.pageH, " mm")), /* @__PURE__ */ (0, import_react3.createElement)("div", { className: "dsh-wb-export-options" }, /* @__PURE__ */ (0, import_react3.createElement)("fieldset", { disabled: busy }, /* @__PURE__ */ (0, import_react3.createElement)("legend", null, t("export.scope")), /* @__PURE__ */ (0, import_react3.createElement)("div", { className: "dsh-wb-export-scopes" }, ["all", "crop", ...selected.length ? ["selected"] : []].map((key) => /* @__PURE__ */ (0, import_react3.createElement)(
      "button",
      {
        type: "button",
        key,
        "aria-pressed": scope === key,
        onClick: () => key === "crop" ? setCropping(true) : setScope(key)
      },
      t(key === "crop" && scope === "crop" ? "export.redraw" : "export." + key),
      key === "selected" ? " (" + selected.length + ")" : "",
      scope === key ? /* @__PURE__ */ (0, import_react3.createElement)(Icon, { name: "check", size: 16 }) : key === "crop" ? /* @__PURE__ */ (0, import_react3.createElement)(Icon, { name: "chevron", size: 15 }) : null
    )))), /* @__PURE__ */ (0, import_react3.createElement)("fieldset", { disabled: busy }, /* @__PURE__ */ (0, import_react3.createElement)("legend", null, t("export.direction")), /* @__PURE__ */ (0, import_react3.createElement)("div", { className: "dsh-wb-export-directions" }, ["auto", "landscape", "portrait"].map((key) => /* @__PURE__ */ (0, import_react3.createElement)(
      "button",
      {
        key,
        type: "button",
        "aria-pressed": direction === key,
        onClick: () => setDirection(key)
      },
      t("export." + key)
    ))), /* @__PURE__ */ (0, import_react3.createElement)("p", null, t("export.margin"))), /* @__PURE__ */ (0, import_react3.createElement)("div", { className: "dsh-wb-export-results" }, /* @__PURE__ */ (0, import_react3.createElement)("div", { role: "status" }, empty ? t("export.empty") : busy ? t("export.busy") : message), /* @__PURE__ */ (0, import_react3.createElement)("button", { type: "button", className: "dsh-wb-export-pdf", disabled: empty || busy, onClick: () => save("pdf") }, t("export.pdf")), /* @__PURE__ */ (0, import_react3.createElement)("button", { type: "button", disabled: empty || busy, onClick: () => save("png") }, t("export.png"), " ", /* @__PURE__ */ (0, import_react3.createElement)("small", null, plan.width, " \xD7 ", plan.height, " px")))))
  );
}

// client/src/BoardActivity.jsx
var import_react4 = require("react");
function useActivityPhase(client, live, running, interrupting) {
  const { activity, liveError } = client.state;
  const [delayedId, setDelayedId] = (0, import_react4.useState)(null);
  (0, import_react4.useEffect)(() => {
    if (!activity || activity.stage === "active") return;
    const ms = Math.max(0, activity.start + 3e4 - performance.now());
    const timer = setTimeout(() => setDelayedId(activity.id), ms);
    return () => clearTimeout(timer);
  }, [activity]);
  return activityPhase(activity, live, running, liveError, interrupting, activity?.id === delayedId);
}
function BoardActivity({ activity, phase, t }) {
  const [now, setNow] = (0, import_react4.useState)(() => performance.now());
  (0, import_react4.useEffect)(() => {
    const timer = setInterval(() => setNow(performance.now()), 1e3);
    return () => clearInterval(timer);
  }, []);
  const elapsed = now - activity.start;
  return /* @__PURE__ */ (0, import_react4.createElement)("div", { className: "dsh-wb-activity", "data-phase": phase }, /* @__PURE__ */ (0, import_react4.createElement)("span", { className: "dsh-wb-activity-dots", "aria-hidden": "true" }, /* @__PURE__ */ (0, import_react4.createElement)("i", null), /* @__PURE__ */ (0, import_react4.createElement)("i", null), /* @__PURE__ */ (0, import_react4.createElement)("i", null)), /* @__PURE__ */ (0, import_react4.createElement)("strong", null, t("activity." + phase)), /* @__PURE__ */ (0, import_react4.createElement)("span", { className: "dsh-wb-activity-time", role: "timer", "aria-live": "off" }, elapsedLabel(elapsed)), /* @__PURE__ */ (0, import_react4.createElement)("span", { className: "dsh-wb-activity-text", dir: "auto" }, activity.text));
}

// client/src/WhiteboardCanvas.jsx
var import_react5 = require("react");
function isSpaceTarget(target) {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('input, textarea, select, button, a, [contenteditable="true"]'));
}
function createShapeDraft(inter, color, t) {
  const { tool, start, current, end, moved } = inter;
  if (tool === "line" || tool === "arrow") {
    const to = moved ? current : { x: clamp(start.x + 260, WORLD_MIN, WORLD_MAX), y: clamp(start.y - 80, WORLD_MIN, WORLD_MAX) };
    return draftConnector(tool, start, to);
  }
  let x;
  let y;
  let w;
  let h13;
  if (moved) {
    x = Math.min(start.x, current.x);
    y = Math.min(start.y, current.y);
    w = Math.max(8, Math.abs(current.x - start.x));
    h13 = Math.max(8, Math.abs(current.y - start.y));
    x = clamp(x, WORLD_MIN, WORLD_MAX - w);
    y = clamp(y, WORLD_MIN, WORLD_MAX - h13);
  } else {
    const [dw, dh] = DEFAULT_SIZES[tool] ?? [200, 124];
    w = dw;
    h13 = dh;
    x = clamp(start.x - w / 2, WORLD_MIN, WORLD_MAX - w);
    y = clamp(start.y - h13 / 2, WORLD_MIN, WORLD_MAX - h13);
  }
  const isText = tool === "text";
  const isSticky = tool === "sticky";
  return {
    id: "draft",
    type: tool,
    x,
    y,
    w,
    h: h13,
    text: "",
    color,
    fontSize: isText ? 28 : isSticky ? 24 : 22,
    align: isText || isSticky ? "left" : "center",
    style: "solid",
    points: []
  };
}
var WhiteboardCanvas = (0, import_react5.forwardRef)(function WhiteboardCanvas2({
  board,
  preview,
  onInk,
  t,
  tool,
  color,
  selection,
  setSelection,
  editingId,
  setEditingId,
  onCommit,
  onToolChange,
  onZoomChange,
  onViewChange
}, ref) {
  const stageRef = (0, import_react5.useRef)(null);
  const canvasRef = (0, import_react5.useRef)(null);
  const textareaRef = (0, import_react5.useRef)(null);
  const viewRef = (0, import_react5.useRef)({ scale: 0.5, tx: 0, ty: 0 });
  const boardRef = (0, import_react5.useRef)(board);
  boardRef.current = board;
  const previewRef = (0, import_react5.useRef)(null);
  previewRef.current = preview;
  const previousDraft = (0, import_react5.useRef)(null);
  const selectionRef = (0, import_react5.useRef)(selection);
  selectionRef.current = selection;
  const editingRef = (0, import_react5.useRef)(editingId);
  editingRef.current = editingId;
  const toolRef = (0, import_react5.useRef)(tool);
  toolRef.current = tool;
  const colorRef = (0, import_react5.useRef)(color);
  colorRef.current = color;
  const tRef = (0, import_react5.useRef)(t);
  tRef.current = t;
  const callbacksRef = (0, import_react5.useRef)({});
  callbacksRef.current = { onInk, setSelection, setEditingId, onCommit, onToolChange, onZoomChange, onViewChange };
  const interactionRef = (0, import_react5.useRef)(null);
  const spaceRef = (0, import_react5.useRef)(false);
  const userMovedRef = (0, import_react5.useRef)(false);
  const renderStateRef = (0, import_react5.useRef)({ previewMap: /* @__PURE__ */ new Map(), erased: /* @__PURE__ */ new Set(), draft: null, marquee: null });
  const revealRef = (0, import_react5.useRef)({ items: /* @__PURE__ */ new Map(), raf: 0 });
  const drawRef = (0, import_react5.useRef)(null);
  const prevBoardRef = (0, import_react5.useRef)(null);
  const [editText, setEditText] = (0, import_react5.useState)("");
  const editTextRef = (0, import_react5.useRef)("");
  const [, setViewVersion] = (0, import_react5.useState)(0);
  const displayElements = (0, import_react5.useCallback)(() => {
    const elements = boardRef.current?.elements ?? [];
    const renderState = renderStateRef.current;
    const out = [];
    for (const element of elements) {
      if (renderState.erased.has(element.id)) continue;
      out.push(renderState.previewMap.get(element.id) ?? element);
    }
    return out;
  }, []);
  const draw = (0, import_react5.useCallback)(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const theme = readTheme(stage);
    const { scale, tx, ty } = viewRef.current;
    const transform = () => ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * tx, dpr * ty);
    const tr = tRef.current;
    ctx.save();
    ctx.fillStyle = theme.paper;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
    ctx.save();
    transform();
    if (scale >= 0.16) {
      const worldLeft = (0 - tx) / scale;
      const worldRight = (rect.width - tx) / scale;
      const worldTop = (0 - ty) / scale;
      const worldBottom = (rect.height - ty) / scale;
      const spacing = 48;
      const startX = Math.floor((worldLeft - 24) / spacing) * spacing + 24;
      const startY = Math.floor((worldTop - 24) / spacing) * spacing + 24;
      const dot = Math.max(1.25, 1.14 / scale);
      ctx.fillStyle = theme.grid;
      ctx.globalAlpha = 0.36;
      for (let gx = startX; gx <= worldRight; gx += spacing) {
        for (let gy = startY; gy <= worldBottom; gy += spacing) {
          ctx.fillRect(gx, gy, dot, dot);
        }
      }
    }
    ctx.restore();
    ctx.save();
    transform();
    const renderState = renderStateRef.current;
    const elements = displayElements();
    const frameNow = typeof performance !== "undefined" ? performance.now() : 0;
    const markVisible = (element, draft) => {
      const left = element.x * scale + tx;
      const top = element.y * scale + ty;
      if (left < rect.width && top < rect.height && left + element.w * scale > 0 && top + element.h * scale > 0) {
        callbacksRef.current.onInk?.(element, draft);
      }
    };
    for (const element of elements) {
      if ((element.x + element.w) * scale + tx < -24 || element.x * scale + tx > rect.width + 24 || (element.y + element.h) * scale + ty < -24 || element.y * scale + ty > rect.height + 24) continue;
      const isEditing = element.id === editingRef.current;
      let reveal = 1;
      const animation = revealRef.current.items.get(element.id);
      if (animation) {
        const raw = (frameNow - animation.startAt) / Math.max(1, animation.duration);
        if (raw <= 0) continue;
        const linear = clamp(raw, 0, 1);
        reveal = element.lesson ? linear : 1 - Math.pow(1 - linear, 3);
      }
      drawElement(ctx, element, theme, {
        placeholder: element.type === "text" ? tr("board.placeholder.text") : tr("board.placeholder.sticky"),
        placeholderOpacity: 0.42,
        skipText: isEditing,
        reveal
      });
      if (!isEditing && reveal > 0 && !renderState.previewMap.has(element.id)) markVisible(element, false);
    }
    if (previewRef.current) {
      ctx.save();
      ctx.globalAlpha = 0.8;
      for (const element of previewRef.current.diagram ?? [previewRef.current]) {
        drawElement(ctx, element, theme);
        markVisible(element, true);
      }
      ctx.restore();
    }
    if (renderState.draft) {
      drawElement(ctx, renderState.draft, theme, { skipText: renderState.draft.id === editingRef.current });
    }
    if (renderState.marquee) {
      const { x1, x2, y1, y2 } = renderState.marquee;
      const left = Math.min(x1, x2);
      const top = Math.min(y1, y2);
      const mw = Math.abs(x2 - x1);
      const mh = Math.abs(y2 - y1);
      ctx.save();
      ctx.fillStyle = theme.brand;
      ctx.globalAlpha = 0.09;
      ctx.fillRect(left, top, mw, mh);
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = theme.brand;
      ctx.lineWidth = 1.4 / Math.max(scale, 0.2);
      ctx.setLineDash([7 / Math.max(scale, 0.2), 5 / Math.max(scale, 0.2)]);
      ctx.strokeRect(left, top, mw, mh);
      ctx.restore();
    }
    ctx.restore();
    ctx.save();
    transform();
    drawSelection(ctx, elements, selectionRef.current, theme, scale);
    ctx.restore();
  }, [displayElements]);
  drawRef.current = draw;
  (0, import_react5.useEffect)(() => {
    if (preview) previousDraft.current = preview;
    const current = board;
    const previous = prevBoardRef.current;
    prevBoardRef.current = current;
    if (!current || !previous) return;
    if (!(current.revision > previous.revision)) return;
    const reduced = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const previousIds = new Map(previous.elements.map((element) => [element.id, element]));
    const draft = previousDraft.current;
    previousDraft.current = null;
    const added = (current.elements ?? []).filter(
      (element) => current.lastActor === "agent" && element.createdBy === "agent" && (!previousIds.has(element.id) || element.lesson && element.text !== previousIds.get(element.id).text) && !(draft && draft.revision === previous.revision && (draft.diagram ? draft.diagram.some((e) => e.type === element.type && e.text === element.text && e.x === element.x && e.y === element.y) : draft.text === element.text))
    );
    if (added.length === 0) return;
    const registry = revealRef.current;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    let latestEnd = now;
    for (const item of registry.items.values()) latestEnd = Math.max(latestEnd, item.startAt + item.duration);
    let cursor = latestEnd;
    const sequential = added.length <= 7;
    const durationFor = (element) => {
      if (element.type === "draw") {
        const pairs = Array.isArray(element.points) ? Math.floor(element.points.length / 2) : 3;
        return Math.min(780, Math.max(220, 180 + pairs * 16));
      }
      if (element.type === "line" || element.type === "arrow") return 340;
      if (element.lesson) return clamp(390 + element.text.length * 16, 480, 1050);
      if (element.type === "text") return 280;
      return 300;
    };
    for (const element of added) {
      if (registry.items.has(element.id)) continue;
      const duration = durationFor(element);
      registry.items.set(element.id, { startAt: cursor, duration });
      cursor += sequential ? duration + 55 : Math.min(duration, 110) + 40;
    }
    if (registry.raf) return;
    const tick = () => {
      const time = typeof performance !== "undefined" ? performance.now() : Date.now();
      for (const [id, item] of [...registry.items.entries()]) {
        if (time >= item.startAt + item.duration) registry.items.delete(id);
      }
      drawRef.current?.();
      if (registry.items.size > 0) {
        registry.raf = requestAnimationFrame(tick);
      } else {
        registry.raf = 0;
      }
    };
    registry.raf = requestAnimationFrame(tick);
  }, [board?.revision, preview?.id]);
  (0, import_react5.useEffect)(() => () => {
    if (revealRef.current.raf) cancelAnimationFrame(revealRef.current.raf);
    revealRef.current.raf = 0;
    revealRef.current.items.clear();
  }, []);
  const reportView = (0, import_react5.useCallback)(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const { scale, tx, ty } = viewRef.current;
    const cx = (rect.width / 2 - tx) / scale;
    const cy = (rect.height / 2 - ty) / scale;
    callbacksRef.current.onViewChange?.({
      cx: Math.round(cx * 100) / 100,
      cy: Math.round(cy * 100) / 100,
      width: Math.round(rect.width / scale),
      height: Math.round(rect.height / scale),
      scale
    });
  }, []);
  const applyFit = (0, import_react5.useCallback)((bounds, { userMoved = false } = {}) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const compact = rect.width < 760;
    const left = compact ? 16 : 86;
    const right = compact ? 16 : 26;
    const top = compact ? 94 : 24;
    const bottom = compact ? 118 : 84;
    const availW = Math.max(120, rect.width - left - right);
    const availH = Math.max(120, rect.height - top - bottom);
    const scale = clamp(Math.min(availW / Math.max(1, bounds.w), availH / Math.max(1, bounds.h)), 0.08, 1.22);
    const tx = left + (availW - bounds.w * scale) / 2 - bounds.x * scale;
    const ty = top + (availH - bounds.h * scale) / 2 - bounds.y * scale;
    viewRef.current = { scale, tx, ty };
    userMovedRef.current = userMoved;
    callbacksRef.current.onZoomChange?.(scale);
    draw();
    setViewVersion((value) => value + 1);
    reportView();
  }, [draw, reportView]);
  const fitAll = (0, import_react5.useCallback)(() => {
    const elements = boardRef.current?.elements ?? [];
    const bounds = contentBounds(elements) ?? fallbackBounds();
    const pad = elements.length === 0 ? 0 : 60;
    applyFit({
      x: bounds.x - pad,
      y: bounds.y - pad,
      w: bounds.w + pad * 2,
      h: bounds.h + pad * 2
    }, { userMoved: false });
  }, [applyFit]);
  const followLesson = (0, import_react5.useCallback)(() => {
    const state = boardRef.current;
    const current = previewRef.current ?? state.elements.at(-1);
    if (userMovedRef.current || interactionRef.current || editingRef.current) return false;
    if (state.elements.some((e) => !e.lesson && e.type !== "text" && e.createdBy === "agent")) {
      const bounds = contentBounds(previewRef.current?.lesson ? [...state.elements, current] : state.elements);
      if (bounds && bounds.w <= 3600 && bounds.h <= 2e3) {
        applyFit({ x: bounds.x - 44, y: bounds.y - 44, w: bounds.w + 88, h: bounds.h + 88 });
        return true;
      }
    }
    if (!current?.lesson) return false;
    const group = state.elements.filter((row) => row.lesson?.group === current.lesson.group);
    const startY = group[0]?.y ?? current.y;
    const height = Math.max(current.h, 480);
    applyFit({
      x: current.x - 12,
      y: Math.max(startY, current.y + current.h - height),
      w: current.w + 24,
      h: height
    });
    return true;
  }, [applyFit]);
  (0, import_react5.useEffect)(() => {
    if (!preview?.diagram && (preview || board.lastActor === "agent")) {
      const followed = followLesson();
      if (!followed && !preview && !userMovedRef.current && !interactionRef.current && !editingRef.current && board.elements.length && !board.elements.some((e) => e.lesson)) fitAll();
    }
    draw();
  }, [board, preview, followLesson, draw, fitAll]);
  const focusBlank = (0, import_react5.useCallback)(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const elements = boardRef.current?.elements ?? [];
    const bounds = contentBounds(elements);
    if (!bounds) {
      applyFit({ x: 0, y: 0, w: BLANK_AREA_WIDTH, h: BLANK_AREA_HEIGHT }, { userMoved: true });
      return;
    }
    const view2 = viewRef.current;
    const visibleLeft = (0 - view2.tx) / view2.scale;
    const visibleRight = (rect.width - view2.tx) / view2.scale;
    const contentRight = bounds.x + bounds.w;
    const alreadyInBlank = visibleLeft > contentRight + BLANK_AREA_GAP / 2;
    applyFit({
      x: alreadyInBlank ? visibleRight + BLANK_AREA_GAP : contentRight + BLANK_AREA_GAP,
      y: bounds.y,
      w: BLANK_AREA_WIDTH,
      h: BLANK_AREA_HEIGHT
    }, { userMoved: true });
  }, [applyFit]);
  const zoomAt = (0, import_react5.useCallback)((factor, screenX, screenY) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const cx = screenX ?? rect.width / 2;
    const cy = screenY ?? rect.height / 2;
    const view2 = viewRef.current;
    const nextScale = clamp(view2.scale * factor, 0.08, 2.6);
    const ratio = nextScale / view2.scale;
    viewRef.current = {
      scale: nextScale,
      tx: cx - (cx - view2.tx) * ratio,
      ty: cy - (cy - view2.ty) * ratio
    };
    userMovedRef.current = true;
    callbacksRef.current.onZoomChange?.(nextScale);
    draw();
    setViewVersion((value) => value + 1);
    reportView();
  }, [draw, reportView]);
  (0, import_react5.useImperativeHandle)(ref, () => ({
    zoomIn: () => zoomAt(1.18),
    zoomOut: () => zoomAt(1 / 1.18),
    fit: () => {
      fitAll();
    },
    focusBlank: () => {
      focusBlank();
    }
  }), [fitAll, focusBlank, zoomAt]);
  (0, import_react5.useEffect)(() => {
    const stage = stageRef.current;
    if (!stage) return void 0;
    let previous = stage.getBoundingClientRect();
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.contentRect;
      if (next.width < 2 || next.height < 2) return;
      if (userMovedRef.current || editingRef.current || interactionRef.current) {
        if (!interactionRef.current) viewRef.current = resizeView(viewRef.current, previous, next);
        draw();
        setViewVersion((value) => value + 1);
        reportView();
      } else if (!followLesson()) fitAll();
      previous = next;
    });
    observer.observe(stage);
    const frame = requestAnimationFrame(() => {
      if (!followLesson()) fitAll();
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [draw, fitAll, followLesson, reportView]);
  (0, import_react5.useEffect)(() => {
    const observer = new MutationObserver(() => draw());
    const observe = (element) => observer.observe(element, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme", "data-color-scheme"]
    });
    observe(document.documentElement);
    if (document.body) observe(document.body);
    return () => observer.disconnect();
  }, [draw]);
  (0, import_react5.useEffect)(() => {
    draw();
  }, [selection, editingId, draw]);
  (0, import_react5.useEffect)(() => {
    const canvas = canvasRef.current;
    if (!canvas) return void 0;
    const onWheel = (event) => {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      userMovedRef.current = true;
      if (event.ctrlKey || event.metaKey) {
        zoomAt(event.deltaY < 0 ? 1.1 : 1 / 1.1, event.clientX - rect.left, event.clientY - rect.top);
      } else {
        const view2 = viewRef.current;
        viewRef.current = { ...view2, tx: view2.tx - event.deltaX, ty: view2.ty - event.deltaY };
        draw();
        setViewVersion((value) => value + 1);
        reportView();
      }
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [draw, zoomAt, reportView]);
  (0, import_react5.useEffect)(() => {
    const down = (event) => {
      if (event.code !== "Space" || isSpaceTarget(event.target) || isSpaceTarget(document.activeElement)) return;
      event.preventDefault();
      spaceRef.current = true;
      canvasRef.current?.classList.add("is-space");
    };
    const up = (event) => {
      if (event.type === "keyup" && event.code !== "Space") return;
      spaceRef.current = false;
      canvasRef.current?.classList.remove("is-space");
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", up);
    };
  }, []);
  (0, import_react5.useEffect)(() => {
    if (!editingId) {
      setEditText("");
      editTextRef.current = "";
      return void 0;
    }
    const element = boardRef.current?.elements?.find((item) => item.id === editingId);
    const text = element?.text ?? "";
    setEditText(text);
    editTextRef.current = text;
    const frame = requestAnimationFrame(() => {
      textareaRef.current?.focus({ preventScroll: true });
      textareaRef.current?.select();
    });
    return () => cancelAnimationFrame(frame);
  }, [editingId]);
  (0, import_react5.useEffect)(() => {
    const textarea = textareaRef.current;
    if (!textarea || !editingId) return;
    const element = boardRef.current?.elements?.find((item) => item.id === editingId);
    const minimum = element ? Math.max(36, element.h * viewRef.current.scale) : 36;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.max(minimum, textarea.scrollHeight)}px`;
  }, [editText, editingId, board?.revision]);
  const pointFromEvent = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const sx = event.clientX - rect.left;
    const sy = event.clientY - rect.top;
    const view2 = viewRef.current;
    return { sx, sy, x: (sx - view2.tx) / view2.scale, y: (sy - view2.ty) / view2.scale };
  };
  const startCapture = (event, interaction) => {
    interaction.pointerId = event.pointerId;
    interactionRef.current = interaction;
    try {
      canvasRef.current.setPointerCapture(event.pointerId);
    } catch {
    }
    event.preventDefault();
  };
  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.button !== 1) return;
    const canvas = canvasRef.current;
    canvas?.focus({ preventScroll: true });
    if (editingRef.current) {
      textareaRef.current?.blur();
      return;
    }
    const view2 = viewRef.current;
    const point2 = pointFromEvent(event);
    const activeTool = toolRef.current;
    const elements = displayElements();
    const additive = event.shiftKey;
    const currentSelection = selectionRef.current;
    if (event.button === 1 || spaceRef.current || activeTool === "hand") {
      startCapture(event, {
        mode: "pan",
        sx: point2.sx,
        sy: point2.sy,
        tx: view2.tx,
        ty: view2.ty,
        scale: view2.scale
      });
      canvas?.classList.add("is-grabbing");
      return;
    }
    if (activeTool === "select") {
      if (currentSelection.length === 1) {
        const single = elements.find((element) => element.id === currentSelection[0]);
        const handle = single ? hitHandle(single, point2.x, point2.y, view2.scale) : null;
        if (single && handle) {
          startCapture(event, { mode: "resize", handle, original: { ...single }, start: point2, changed: false });
          return;
        }
      }
      const hit = hitElement(elements, point2.x, point2.y, 10 / view2.scale);
      if (hit) {
        let nextSelection;
        if (additive) {
          nextSelection = currentSelection.includes(hit.id) ? currentSelection.filter((id) => id !== hit.id) : [...currentSelection, hit.id];
        } else {
          nextSelection = currentSelection.includes(hit.id) ? currentSelection : [hit.id];
        }
        callbacksRef.current.setSelection(nextSelection);
        if (!nextSelection.includes(hit.id)) return;
        const originals = elements.filter((element) => nextSelection.includes(element.id)).map((element) => ({ ...element }));
        startCapture(event, { mode: "move", start: point2, originals, moved: false });
        return;
      }
      if (currentSelection.length > 0 && !additive) callbacksRef.current.setSelection([]);
      startCapture(event, { mode: "marquee", start: point2, current: point2, additive, before: currentSelection });
      return;
    }
    if (activeTool === "eraser") {
      const hit = hitElement(elements, point2.x, point2.y, 12 / view2.scale);
      const ids = new Set(hit ? [hit.id] : []);
      if (hit) renderStateRef.current.erased = new Set(ids);
      startCapture(event, { mode: "erase", ids });
      draw();
      return;
    }
    const clamped = {
      x: clamp(point2.x, WORLD_MIN, WORLD_MAX),
      y: clamp(point2.y, WORLD_MIN, WORLD_MAX)
    };
    if (activeTool === "pen") {
      const points2 = [clamped.x, clamped.y];
      renderStateRef.current.draft = draftDraw(points2, colorRef.current);
      startCapture(event, { mode: "pen", points: points2 });
      draw();
      return;
    }
    if (["text", "sticky", "rect", "ellipse", "diamond", "arrow", "line"].includes(activeTool)) {
      const interaction = { mode: "create", tool: activeTool, start: clamped, current: clamped, moved: false };
      renderStateRef.current.draft = createShapeDraft(interaction, colorRef.current, tRef.current);
      startCapture(event, interaction);
      draw();
    }
  };
  const handlePointerMove = (event) => {
    const interaction = interactionRef.current;
    if (!interaction) return;
    const view2 = viewRef.current;
    const point2 = pointFromEvent(event);
    const renderState = renderStateRef.current;
    if (interaction.mode === "pan") {
      viewRef.current = {
        scale: interaction.scale,
        tx: interaction.tx + (point2.sx - interaction.sx),
        ty: interaction.ty + (point2.sy - interaction.sy)
      };
      userMovedRef.current = true;
      draw();
      reportView();
      return;
    }
    if (interaction.mode === "move") {
      const dx = point2.x - interaction.start.x;
      const dy = point2.y - interaction.start.y;
      if (Math.abs(dx) + Math.abs(dy) > 1) interaction.moved = true;
      const preview2 = /* @__PURE__ */ new Map();
      for (const original of interaction.originals) {
        preview2.set(original.id, { ...original, ...moveBox(original, dx, dy) });
      }
      renderState.previewMap = preview2;
      draw();
      return;
    }
    if (interaction.mode === "resize") {
      const box = resizeBox(interaction.original, interaction.handle, {
        x: clamp(point2.x, WORLD_MIN, WORLD_MAX),
        y: clamp(point2.y, WORLD_MIN, WORLD_MAX)
      });
      renderState.previewMap = /* @__PURE__ */ new Map([[interaction.original.id, { ...interaction.original, ...box }]]);
      interaction.changed = true;
      draw();
      return;
    }
    if (interaction.mode === "marquee") {
      interaction.current = point2;
      renderState.marquee = { x1: interaction.start.x, y1: interaction.start.y, x2: point2.x, y2: point2.y };
      const hits = elementsIntersecting(boardRef.current?.elements ?? [], renderState.marquee);
      const next = interaction.additive ? [.../* @__PURE__ */ new Set([...interaction.before, ...hits])] : hits;
      callbacksRef.current.setSelection(next);
      draw();
      return;
    }
    if (interaction.mode === "erase") {
      const hit = hitElement(displayElements(), point2.x, point2.y, 12 / view2.scale);
      if (hit && !interaction.ids.has(hit.id)) {
        interaction.ids.add(hit.id);
        renderState.erased = new Set(interaction.ids);
        draw();
      }
      return;
    }
    if (interaction.mode === "pen") {
      const x = clamp(point2.x, WORLD_MIN, WORLD_MAX);
      const y = clamp(point2.y, WORLD_MIN, WORLD_MAX);
      const lastX = interaction.points[interaction.points.length - 2];
      const lastY = interaction.points[interaction.points.length - 1];
      if (Math.hypot(x - lastX, y - lastY) >= 2) {
        interaction.points.push(x, y);
        renderState.draft = draftDraw(interaction.points, colorRef.current);
        draw();
      }
      return;
    }
    if (interaction.mode === "create") {
      interaction.current = {
        x: clamp(point2.x, WORLD_MIN, WORLD_MAX),
        y: clamp(point2.y, WORLD_MIN, WORLD_MAX)
      };
      if (Math.hypot(interaction.current.x - interaction.start.x, interaction.current.y - interaction.start.y) > 6) interaction.moved = true;
      renderState.draft = createShapeDraft(interaction, colorRef.current, tRef.current);
      draw();
    }
  };
  const handlePointerUp = (event) => {
    const interaction = interactionRef.current;
    if (!interaction) return;
    interactionRef.current = null;
    try {
      canvasRef.current?.releasePointerCapture(event.pointerId);
    } catch {
    }
    canvasRef.current?.classList.remove("is-grabbing");
    const renderState = renderStateRef.current;
    const preview2 = renderState.previewMap;
    const commit = callbacksRef.current.onCommit;
    const callbacks = callbacksRef.current;
    const view2 = viewRef.current;
    const point2 = pointFromEvent(event);
    const finish = () => {
      renderStateRef.current = { previewMap: /* @__PURE__ */ new Map(), erased: /* @__PURE__ */ new Set(), draft: null, marquee: null };
      draw();
    };
    if (interaction.mode === "move") {
      if (interaction.moved && preview2.size > 0) {
        const ops = [];
        const undos = [];
        const redos = [];
        for (const original of interaction.originals) {
          const next = preview2.get(original.id);
          if (!next || next.x === original.x && next.y === original.y) continue;
          ops.push({ type: "update", id: original.id, patch: { x: next.x, y: next.y } });
          undos.push({ type: "update", id: original.id, patch: { x: original.x, y: original.y } });
          redos.push({ type: "update", id: original.id, patch: { x: next.x, y: next.y } });
        }
        finish();
        if (ops.length > 0) void commit(ops, undos, redos);
        return;
      }
      finish();
      return;
    }
    if (interaction.mode === "resize") {
      const original = interaction.original;
      const next = preview2.get(original.id);
      if (next && interaction.changed) {
        const oldPatch = { x: original.x, y: original.y, w: original.w, h: original.h };
        const newPatch = { x: next.x, y: next.y, w: next.w, h: next.h };
        finish();
        void commit(
          [{ type: "update", id: original.id, patch: newPatch }],
          [{ type: "update", id: original.id, patch: oldPatch }],
          [{ type: "update", id: original.id, patch: newPatch }]
        );
        return;
      }
      finish();
      return;
    }
    if (interaction.mode === "erase") {
      const ids = [...interaction.ids];
      if (ids.length > 0) {
        const idSet = new Set(ids);
        const removed = (boardRef.current?.elements ?? []).filter((element) => idSet.has(element.id));
        finish();
        if (removed.length > 0) {
          void commit(
            [{ type: "delete", ids }],
            [{ type: "restore", elements: removed }],
            [{ type: "delete", ids }]
          );
        }
        return;
      }
      finish();
      return;
    }
    if (interaction.mode === "pen") {
      if (interaction.points.length >= 4) {
        const id = newId("st");
        const input = { id, type: "draw", points: [...interaction.points], color: colorRef.current };
        finish();
        callbacks.setSelection([]);
        void commit([{ type: "add", elements: [input] }], [{ type: "delete", ids: [id] }], [{ type: "add", elements: [input] }]);
        return;
      }
      finish();
      return;
    }
    if (interaction.mode === "create") {
      const activeTool = interaction.tool;
      const start = interaction.start;
      const current = interaction.current;
      const moved = interaction.moved;
      let input;
      let id = newId("el");
      if (activeTool === "line" || activeTool === "arrow") {
        const to = moved ? current : {
          x: clamp(start.x + 260, WORLD_MIN, WORLD_MAX),
          y: clamp(start.y - 80, WORLD_MIN, WORLD_MAX)
        };
        input = { id, type: activeTool, from: { ...start }, to, color: colorRef.current };
      } else {
        let x;
        let y;
        let w;
        let h13;
        if (moved) {
          x = Math.min(start.x, current.x);
          y = Math.min(start.y, current.y);
          w = Math.max(8, Math.abs(current.x - start.x));
          h13 = Math.max(8, Math.abs(current.y - start.y));
          x = clamp(x, WORLD_MIN, WORLD_MAX - w);
          y = clamp(y, WORLD_MIN, WORLD_MAX - h13);
        } else {
          const [dw, dh] = DEFAULT_SIZES[activeTool] ?? [200, 124];
          w = dw;
          h13 = dh;
          x = clamp(start.x - w / 2, WORLD_MIN, WORLD_MAX - w);
          y = clamp(start.y - h13 / 2, WORLD_MIN, WORLD_MAX - h13);
        }
        const isText = activeTool === "text";
        const isSticky = activeTool === "sticky";
        input = {
          id,
          type: activeTool,
          x,
          y,
          w,
          h: h13,
          text: "",
          color: colorRef.current,
          fontSize: isText ? 28 : isSticky ? 24 : 22,
          align: isText || isSticky ? "left" : "center"
        };
      }
      finish();
      callbacks.setSelection([id]);
      callbacks.onToolChange?.("select");
      const committed = commit(
        [{ type: "add", elements: [input] }],
        [{ type: "delete", ids: [id] }],
        [{ type: "add", elements: [input] }]
      );
      if (activeTool === "text" || activeTool === "sticky") {
        Promise.resolve(committed).then((ok) => {
          if (ok) callbacksRef.current.setEditingId?.(id);
        });
      }
      return;
    }
    finish();
  };
  const handleDoubleClick = (event) => {
    if (editingRef.current) return;
    const point2 = pointFromEvent(event);
    const hit = hitElement(boardRef.current?.elements ?? [], point2.x, point2.y, 10 / viewRef.current.scale);
    if (!hit || ["line", "arrow", "draw", "figure"].includes(hit.type)) return;
    callbacksRef.current.setSelection([hit.id]);
    callbacksRef.current.setEditingId?.(hit.id);
  };
  const editing = editingId ? (board?.elements ?? []).find((element) => element.id === editingId) : null;
  const view = viewRef.current;
  const editStyle = editing ? {
    left: `${editing.x * view.scale + view.tx}px`,
    top: `${editing.y * view.scale + view.ty}px`,
    width: `${Math.max(72, editing.w * view.scale)}px`,
    minHeight: `${Math.max(36, editing.h * view.scale)}px`,
    fontSize: `${Math.max(12, Math.min(40, (editing.fontSize || 24) * view.scale))}px`,
    lineHeight: 1.34
  } : void 0;
  const commitEdit = () => {
    const id = editingRef.current;
    if (!id) return;
    const element = boardRef.current?.elements?.find((item) => item.id === id);
    const nextText = editTextRef.current;
    callbacksRef.current.setEditingId?.(null);
    if (element && nextText !== element.text) {
      const patch = { text: nextText };
      const undoPatch = { text: element.text };
      const redoPatch = { text: nextText };
      if (element.type === "text" || element.type === "sticky") {
        const needed = estimateTextHeight(element, nextText);
        const nextHeight = Math.max(element.h, Math.min(1e3, needed));
        if (nextHeight > element.h + 0.5) {
          const nextY = Math.max(WORLD_MIN, Math.min(element.y, WORLD_MAX - nextHeight));
          patch.h = nextHeight;
          patch.y = nextY;
          undoPatch.h = element.h;
          undoPatch.y = element.y;
          redoPatch.h = nextHeight;
          redoPatch.y = nextY;
        }
      }
      void callbacksRef.current.onCommit(
        [{ type: "update", id, patch }],
        [{ type: "update", id, patch: undoPatch }],
        [{ type: "update", id, patch: redoPatch }]
      );
    }
  };
  const cancelEdit = () => {
    const id = editingRef.current;
    const element = boardRef.current?.elements?.find((item) => item.id === id);
    const text = element?.text ?? "";
    editTextRef.current = text;
    setEditText(text);
    callbacksRef.current.setEditingId?.(null);
  };
  return /* @__PURE__ */ (0, import_react5.createElement)("div", { className: "dsh-wb-canvas-wrap", ref: stageRef }, /* @__PURE__ */ (0, import_react5.createElement)(
    "canvas",
    {
      ref: canvasRef,
      className: "dsh-wb-canvas",
      "data-tool": tool,
      tabIndex: 0,
      role: "application",
      "aria-label": t("board.canvas.aria"),
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerUp,
      onDoubleClick: handleDoubleClick,
      onContextMenu: (event) => event.preventDefault()
    }
  ), editing && /* @__PURE__ */ (0, import_react5.createElement)(
    "textarea",
    {
      ref: textareaRef,
      className: "dsh-wb-text-editor",
      style: editStyle,
      value: editText,
      "aria-label": t("board.textarea.aria"),
      spellCheck: false,
      onChange: (event) => {
        const value = event.target.value.slice(0, 2e3);
        editTextRef.current = value;
        setEditText(value);
      },
      onBlur: commitEdit,
      onFocus: (event) => event.currentTarget.select(),
      onPointerDown: (event) => event.stopPropagation(),
      onKeyDown: (event) => {
        event.stopPropagation();
        if (event.key === "Escape") {
          event.preventDefault();
          cancelEdit();
        } else if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
          event.preventDefault();
          textareaRef.current?.blur();
        }
      }
    }
  ));
});

// client/src/VoiceConsole.jsx
var import_react7 = require("react");

// client/src/audio-gate.js
function createSilenceGate({
  startThreshold = 4e-3,
  holdThreshold = 2e-3,
  hangoverMs = 900,
  sampleRate = 16e3
} = {}) {
  let active = false;
  let silentMs = 0;
  return {
    process(samples) {
      if (!samples || samples.length === 0) return false;
      let energy = 0;
      for (let index = 0; index < samples.length; index += 1) {
        energy += samples[index] * samples[index];
      }
      const rms = Math.sqrt(energy / samples.length);
      if (!active) {
        if (rms < startThreshold) return false;
        active = true;
        silentMs = 0;
      }
      if (rms < holdThreshold) {
        silentMs += samples.length / sampleRate * 1e3;
        if (silentMs >= hangoverMs) {
          active = false;
          silentMs = 0;
        }
      } else {
        silentMs = 0;
      }
      return true;
    },
    reset() {
      active = false;
      silentMs = 0;
    },
    get active() {
      return active;
    }
  };
}

// client/src/BoardComposer.jsx
var import_react6 = require("react");

// client/src/composer.js
function planBoardSend(draft, text, phase = "plain") {
  const clean = String(text ?? "").trim();
  if (!clean) return { kind: "empty" };
  if (phase && phase !== "plain") return { kind: "busy" };
  const current = String(draft ?? "");
  if (current.trim() !== "") {
    return { kind: "append", draft: `${current.replace(/\s+$/, "")}
${clean}` };
  }
  return { kind: "send", draft: clean };
}

// client/src/BoardComposer.jsx
var MAX_INPUT = 12e3;
var EMPTY_INPUT = Object.freeze({ draft: "", phase: "plain", queue: [] });
function BoardComposer({ t, client, running = false, inputActions, useInput }) {
  const [value, setValue] = (0, import_react6.useState)("");
  const [notice, setNotice] = (0, import_react6.useState)("");
  const [submission, setSubmission] = (0, import_react6.useState)(null);
  const textareaRef = (0, import_react6.useRef)(null);
  const noticeTimerRef = (0, import_react6.useRef)(null);
  const useInputState = typeof useInput === "function" ? useInput : (selector) => selector(EMPTY_INPUT);
  const draft = useInputState((state) => state.draft) ?? "";
  const phase = useInputState((state) => state.phase) ?? "plain";
  const queue = useInputState((state) => state.queue) ?? [];
  const sending = phase !== "plain";
  const busy = sending || Boolean(submission);
  const queued = Array.isArray(queue) ? queue.length : 0;
  (0, import_react6.useEffect)(() => () => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
  }, []);
  (0, import_react6.useEffect)(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(132, Math.max(40, textarea.scrollHeight))}px`;
  }, [value]);
  const flash = (message) => {
    setNotice(message);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => {
      noticeTimerRef.current = null;
      setNotice("");
    }, 4200);
  };
  const submit = async () => {
    const text = value.trim();
    if (!text || busy || !client && !inputActions) return;
    if (typeof client?.sendMessage === "function" && typeof client?.sendPrompt === "function") {
      const mode = running ? "steer" : "queue";
      setNotice("");
      setSubmission(mode);
      try {
        const result = await client.sendMessage(text, mode);
        if (!result?.ok) throw new Error(result?.error || t("composer.error"));
        setValue((current) => current === value ? "" : current);
        flash(mode === "steer" ? t("composer.steered") : t("composer.sent"));
      } catch (error) {
        flash(t("composer.error").replace("{message}", error instanceof Error ? error.message : String(error)));
      } finally {
        setSubmission(null);
        requestAnimationFrame(() => textareaRef.current?.focus({ preventScroll: true }));
      }
      return;
    }
    if (!inputActions || sending) return;
    try {
      const plan = planBoardSend(draft, text, phase);
      if (plan.kind === "busy" || plan.kind === "empty") return;
      if (plan.kind === "append") {
        inputActions.setDraft(plan.draft);
        setValue("");
        flash(t("composer.appended"));
      } else {
        inputActions.setDraft(plan.draft);
        inputActions.submit();
        setValue("");
        flash(t("composer.sent"));
      }
      requestAnimationFrame(() => textareaRef.current?.focus({ preventScroll: true }));
    } catch (error) {
      flash(t("composer.error").replace("{message}", error instanceof Error ? error.message : String(error)));
    }
  };
  const statusText = notice || (sending ? t("composer.sending") : submission ? submission === "steer" ? t("composer.sendingSteer") : t("composer.sending") : running ? t("composer.interjectHint") : queued > 0 ? t("composer.queued").replace("{count}", String(queued)) : t("composer.hint"));
  return /* @__PURE__ */ (0, import_react6.createElement)(
    "form",
    {
      className: "dsh-wb-composer",
      onSubmit: (event) => {
        event.preventDefault();
        void submit();
      }
    },
    /* @__PURE__ */ (0, import_react6.createElement)("div", { className: "dsh-wb-composer-field" }, /* @__PURE__ */ (0, import_react6.createElement)(
      "textarea",
      {
        ref: textareaRef,
        className: "dsh-wb-composer-input",
        rows: 1,
        value,
        maxLength: MAX_INPUT,
        placeholder: running ? t("composer.interjectPlaceholder") : t("composer.placeholder"),
        "aria-label": t("composer.aria"),
        onChange: (event) => setValue(event.target.value),
        onKeyDown: (event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent?.isComposing) {
            event.preventDefault();
            void submit();
          }
        }
      }
    ), /* @__PURE__ */ (0, import_react6.createElement)("div", { className: `dsh-wb-composer-status ${notice ? "is-notice" : ""}`, "aria-live": "polite" }, /* @__PURE__ */ (0, import_react6.createElement)("span", null, statusText), value.length > 1e3 && /* @__PURE__ */ (0, import_react6.createElement)("span", { className: "dsh-wb-composer-count" }, value.length, "/", MAX_INPUT))),
    /* @__PURE__ */ (0, import_react6.createElement)(
      "button",
      {
        type: "submit",
        className: `dsh-wb-composer-send ${running ? "is-interject" : ""}`,
        disabled: !value.trim() || busy || !client && !inputActions,
        title: running ? t("composer.interject") : t("composer.send"),
        "aria-label": running ? t("composer.interject") : t("composer.send")
      },
      /* @__PURE__ */ (0, import_react6.createElement)(Icon, { name: "send", size: 16, strokeWidth: 1.9 }),
      /* @__PURE__ */ (0, import_react6.createElement)("span", null, running ? t("composer.interject") : t("composer.send"))
    )
  );
}

// client/src/VoiceConsole.jsx
function floatToPcm16Base64(samples) {
  const bytes = new Uint8Array(samples.length * 2);
  const view = new DataView(bytes.buffer);
  for (let index = 0; index < samples.length; index += 1) {
    const value = Math.max(-1, Math.min(1, samples[index]));
    view.setInt16(index * 2, value < 0 ? value * 32768 : value * 32767, true);
  }
  let binary = "";
  const step = 32768;
  for (let offset = 0; offset < bytes.length; offset += step) {
    binary += String.fromCharCode(...bytes.subarray(offset, Math.min(bytes.length, offset + step)));
  }
  return btoa(binary);
}
function pcm16Base64ToFloat32(base64) {
  const binary = atob(base64);
  const length = Math.floor(binary.length / 2);
  const samples = new Float32Array(length);
  for (let index = 0; index < length; index += 1) {
    const low = binary.charCodeAt(index * 2);
    const high = binary.charCodeAt(index * 2 + 1);
    let value = low | high << 8;
    if (value >= 32768) value -= 65536;
    samples[index] = value / 32768;
  }
  return samples;
}
function createResampler(inputRate, targetRate) {
  let carry = new Float32Array(0);
  let position = 0;
  const ratio = inputRate / targetRate;
  return (input) => {
    const combined = new Float32Array(carry.length + input.length);
    combined.set(carry);
    combined.set(input, carry.length);
    const output = [];
    let cursor = position;
    while (Math.floor(cursor) + 1 < combined.length) {
      const index = Math.floor(cursor);
      const fraction = cursor - index;
      output.push(combined[index] * (1 - fraction) + combined[index + 1] * fraction);
      cursor += ratio;
    }
    const consumed = Math.min(Math.floor(cursor), combined.length);
    carry = combined.slice(consumed);
    position = Math.max(0, cursor - consumed);
    return Float32Array.from(output);
  };
}
function VoiceConsole({
  t,
  client,
  sessionId,
  config,
  setConfig,
  autoSpeak,
  submitTranscriptRef,
  onOpenSettings,
  inputActions,
  useInput,
  running
}) {
  const [status, setStatus] = (0, import_react7.useState)("idle");
  const [partial, setPartial] = (0, import_react7.useState)("");
  const [transcript, setTranscript] = (0, import_react7.useState)("");
  const [replyText, setReplyText] = (0, import_react7.useState)("");
  const [info, setInfo] = (0, import_react7.useState)("");
  const [errorMsg, setErrorMsg] = (0, import_react7.useState)("");
  const [seconds, setSeconds] = (0, import_react7.useState)(0);
  const statusRef = (0, import_react7.useRef)("idle");
  const tRef = (0, import_react7.useRef)(t);
  tRef.current = t;
  const configRef = (0, import_react7.useRef)(config);
  configRef.current = config;
  const autoSpeakRef = (0, import_react7.useRef)(autoSpeak);
  autoSpeakRef.current = autoSpeak;
  const mountedRef = (0, import_react7.useRef)(true);
  const socketRef = (0, import_react7.useRef)(null);
  const socketPromiseRef = (0, import_react7.useRef)(null);
  const pendingRef = (0, import_react7.useRef)(null);
  const recordingRef = (0, import_react7.useRef)(null);
  const suppressSpeechRef = (0, import_react7.useRef)(false);
  const infoTimerRef = (0, import_react7.useRef)(null);
  const playbackRef = (0, import_react7.useRef)({ context: null, sampleRate: 24e3, sources: /* @__PURE__ */ new Set(), timers: /* @__PURE__ */ new Set(), endAt: 0 });
  const updateStatus = (next) => {
    statusRef.current = next;
    if (mountedRef.current) setStatus(next);
  };
  const showInfo = (text) => {
    if (!mountedRef.current) return;
    setInfo(text);
    if (infoTimerRef.current) clearTimeout(infoTimerRef.current);
    infoTimerRef.current = setTimeout(() => {
      infoTimerRef.current = null;
      if (mountedRef.current) setInfo("");
    }, 4200);
  };
  function cleanupMic() {
    const recording = recordingRef.current;
    recordingRef.current = null;
    if (!recording) return;
    if (recording.timer) clearInterval(recording.timer);
    try {
      recording.processor.disconnect();
    } catch {
    }
    try {
      recording.source.disconnect();
    } catch {
    }
    try {
      recording.sink.disconnect();
    } catch {
    }
    try {
      recording.stream.getTracks().forEach((track) => track.stop());
    } catch {
    }
    try {
      recording.context.close();
    } catch {
    }
  }
  function stopPlayback() {
    const playback = playbackRef.current;
    for (const source of [...playback.sources]) {
      try {
        source.stop();
      } catch {
      }
    }
    playback.sources.clear();
    for (const timer of playback.timers) clearTimeout(timer);
    playback.timers.clear();
    playback.endAt = 0;
    try {
      window.speechSynthesis?.cancel();
    } catch {
    }
  }
  function playbackContext(sampleRate) {
    const playback = playbackRef.current;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!playback.context || playback.context.state === "closed" || playback.sampleRate !== sampleRate) {
      try {
        playback.context?.close();
      } catch {
      }
      try {
        playback.context = new AudioCtor({ sampleRate });
      } catch {
        try {
          playback.context = new AudioCtor();
        } catch {
          return null;
        }
      }
      playback.sampleRate = sampleRate;
      playback.sources = /* @__PURE__ */ new Set();
      playback.timers = /* @__PURE__ */ new Set();
      playback.endAt = 0;
    }
    if (playback.context.state === "suspended") playback.context.resume().catch(() => {
    });
    return playback.context;
  }
  function speakStart(message) {
    if (["connecting", "listening", "processing"].includes(statusRef.current)) {
      suppressSpeechRef.current = true;
      return;
    }
    suppressSpeechRef.current = false;
    stopPlayback();
    if (mountedRef.current) setReplyText(String(message.text ?? ""));
    if (!autoSpeakRef.current) {
      updateStatus("idle");
      return;
    }
    updateStatus("speaking");
    const sampleRate = Number(message.sampleRate) || 24e3;
    playbackContext(sampleRate);
  }
  function speakAudio(message) {
    if (suppressSpeechRef.current) return;
    if (statusRef.current !== "speaking") return;
    const sampleRate = Number(message.sampleRate) || playbackRef.current.sampleRate || 24e3;
    const context = playbackContext(sampleRate);
    if (!context) return;
    let samples;
    try {
      samples = pcm16Base64ToFloat32(String(message.pcm ?? ""));
    } catch {
      return;
    }
    if (samples.length === 0) return;
    const buffer = context.createBuffer(1, samples.length, sampleRate);
    buffer.copyToChannel(samples, 0);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    const playback = playbackRef.current;
    const startAt = Math.max(context.currentTime + 0.025, playback.endAt || 0);
    source.start(startAt);
    playback.endAt = startAt + buffer.duration;
    playback.sources.add(source);
    source.onended = () => playback.sources.delete(source);
  }
  function speakEnd() {
    if (suppressSpeechRef.current) return;
    const playback = playbackRef.current;
    const context = playback.context;
    if (!context) {
      if (statusRef.current === "speaking") updateStatus("idle");
      return;
    }
    const delay2 = Math.max(0, (playback.endAt - context.currentTime) * 1e3) + 120;
    const timer = setTimeout(() => {
      playback.timers.delete(timer);
      if (mountedRef.current && statusRef.current === "speaking") updateStatus("idle");
    }, delay2);
    playback.timers.add(timer);
  }
  function speakFallback(text) {
    if (suppressSpeechRef.current) return;
    stopPlayback();
    suppressSpeechRef.current = false;
    if (mountedRef.current) setReplyText(text);
    if (!autoSpeakRef.current) return;
    const synth = typeof window !== "undefined" ? window.speechSynthesis : void 0;
    const Utterance = typeof SpeechSynthesisUtterance !== "undefined" ? SpeechSynthesisUtterance : void 0;
    if (!synth || !Utterance) {
      if (statusRef.current === "speaking") updateStatus("idle");
      return;
    }
    updateStatus("speaking");
    try {
      const utterance = new Utterance(text);
      utterance.lang = /[\u3400-\u9fff]/.test(text) ? "zh-CN" : "en-US";
      utterance.rate = 1.03;
      utterance.pitch = 1;
      utterance.onend = () => {
        if (statusRef.current === "speaking") updateStatus("idle");
      };
      utterance.onerror = () => {
        if (statusRef.current === "speaking") updateStatus("idle");
      };
      synth.speak(utterance);
    } catch {
      updateStatus("idle");
    }
  }
  function rejectPending(error) {
    const pending = pendingRef.current;
    pendingRef.current = null;
    pending?.reject(error);
  }
  function handleMessage(raw) {
    let message;
    try {
      message = JSON.parse(typeof raw === "string" ? raw : String(raw));
    } catch {
      return;
    }
    if (!message || typeof message.type !== "string") return;
    switch (message.type) {
      case "ready":
        if (pendingRef.current?.kind === "ready") pendingRef.current.resolve();
        break;
      case "partial":
        if (mountedRef.current) setPartial(String(message.text ?? ""));
        break;
      case "transcript":
        if (pendingRef.current?.kind === "transcript") pendingRef.current.resolve(String(message.text ?? ""));
        break;
      case "reply":
        if (mountedRef.current) setReplyText(String(message.text ?? ""));
        break;
      case "error": {
        const error = new Error(message.message || tRef.current("error.generic"));
        if (pendingRef.current) {
          pendingRef.current.reject(error);
        } else {
          cleanupMic();
          if (["listening", "connecting", "processing"].includes(statusRef.current)) updateStatus("error");
          if (mountedRef.current) setErrorMsg(error.message);
        }
        break;
      }
      case "speak_start":
        speakStart(message);
        break;
      case "speak_audio":
        speakAudio(message);
        break;
      case "speak_end":
        speakEnd();
        break;
      case "speak_stop":
        stopPlayback();
        if (statusRef.current === "speaking") updateStatus("idle");
        break;
      case "speak_fallback":
        speakFallback(String(message.text ?? ""));
        break;
      default:
        break;
    }
  }
  function handleSocketClosed(ws) {
    if (socketRef.current === ws) socketRef.current = null;
    const error = new Error(tRef.current("voice.connectionFailed"));
    rejectPending(error);
    if (["listening", "connecting", "processing"].includes(statusRef.current)) {
      cleanupMic();
      updateStatus("error");
      if (mountedRef.current) setErrorMsg(error.message);
    }
  }
  function ensureSocket() {
    if (socketRef.current?.readyState === 1) return Promise.resolve(socketRef.current);
    if (socketPromiseRef.current) return socketPromiseRef.current;
    const promise = new Promise((resolve, reject) => {
      let ws;
      try {
        ws = client.openVoice();
      } catch {
        reject(new Error(tRef.current("voice.connectionFailed")));
        return;
      }
      socketRef.current = ws;
      let opened = false;
      const timer = setTimeout(() => {
        if (opened) return;
        opened = true;
        socketPromiseRef.current = null;
        try {
          ws.close();
        } catch {
        }
        reject(new Error(tRef.current("voice.timeout")));
      }, 9e3);
      ws.addEventListener("open", () => {
        if (opened) return;
        opened = true;
        clearTimeout(timer);
        socketPromiseRef.current = null;
        try {
          ws.send(JSON.stringify({ type: "hello", sessionId, autoSpeak: autoSpeakRef.current }));
        } catch {
          reject(new Error(tRef.current("voice.connectionFailed")));
          return;
        }
        resolve(ws);
      });
      ws.addEventListener("error", () => {
        if (opened) return;
        opened = true;
        clearTimeout(timer);
        socketPromiseRef.current = null;
        reject(new Error(tRef.current("voice.connectionFailed")));
      });
      ws.addEventListener("close", () => {
        if (!opened) {
          opened = true;
          clearTimeout(timer);
          socketPromiseRef.current = null;
          reject(new Error(tRef.current("voice.connectionFailed")));
        }
        handleSocketClosed(ws);
      });
      ws.addEventListener("message", (event) => handleMessage(event.data));
    });
    socketPromiseRef.current = promise;
    promise.catch(() => {
    }).finally(() => {
      if (socketPromiseRef.current === promise) socketPromiseRef.current = null;
    });
    return promise;
  }
  function waitFor(kind, timeoutMs) {
    return new Promise((resolve, reject) => {
      if (pendingRef.current) {
        const previous = pendingRef.current;
        pendingRef.current = null;
        previous.reject(new Error(tRef.current("voice.timeout")));
      }
      const timer = setTimeout(() => {
        if (pendingRef.current?.kind !== kind) return;
        pendingRef.current = null;
        reject(new Error(tRef.current("voice.timeout")));
      }, timeoutMs);
      pendingRef.current = {
        kind,
        resolve: (value) => {
          clearTimeout(timer);
          if (pendingRef.current?.kind === kind) pendingRef.current = null;
          resolve(value);
        },
        reject: (error) => {
          clearTimeout(timer);
          if (pendingRef.current?.kind === kind) pendingRef.current = null;
          reject(error);
        }
      };
    });
  }
  async function startRecording() {
    if (["connecting", "processing"].includes(statusRef.current)) return;
    if (statusRef.current === "listening") {
      await stopRecording();
      return;
    }
    if (socketRef.current?.readyState === 1) {
      try {
        socketRef.current.send(JSON.stringify({ type: "interrupt" }));
      } catch {
      }
    }
    stopPlayback();
    suppressSpeechRef.current = true;
    if (mountedRef.current) {
      setErrorMsg("");
      setInfo("");
      setTranscript("");
      setPartial("");
      setReplyText("");
      setSeconds(0);
    }
    const cfg = configRef.current;
    if (!cfg) {
      updateStatus("error");
      if (mountedRef.current) setErrorMsg(tRef.current("voice.needConfig"));
      onOpenSettings();
      return;
    }
    if (cfg.transcription === "bailian") {
      if (!cfg.hasApiKey) {
        updateStatus("error");
        if (mountedRef.current) setErrorMsg(tRef.current("voice.needConfig"));
        onOpenSettings();
        return;
      }
    } else if (!cfg.deepseekSttReady) {
      updateStatus("error");
      if (mountedRef.current) setErrorMsg(cfg.deepseekSttMessage || tRef.current("voice.deepseekUnavailable"));
      onOpenSettings();
      return;
    }
    const mediaDevices = typeof navigator !== "undefined" ? navigator.mediaDevices : void 0;
    const AudioCtor = typeof window !== "undefined" ? window.AudioContext || window.webkitAudioContext : void 0;
    if (!mediaDevices?.getUserMedia || !AudioCtor) {
      updateStatus("error");
      if (mountedRef.current) setErrorMsg(tRef.current("voice.micUnsupported"));
      return;
    }
    updateStatus("connecting");
    let ws;
    try {
      ws = await ensureSocket();
    } catch (error) {
      if (!mountedRef.current) return;
      updateStatus("error");
      setErrorMsg(error.message);
      return;
    }
    if (!mountedRef.current) return;
    let ready;
    try {
      ready = waitFor("ready", 12e3);
      ws.send(JSON.stringify({ type: "open" }));
      await ready;
    } catch (error) {
      if (!mountedRef.current) return;
      updateStatus("error");
      setErrorMsg(error.message);
      return;
    }
    if (!mountedRef.current) return;
    let stream;
    try {
      stream = await mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
    } catch {
      try {
        socketRef.current?.send(JSON.stringify({ type: "cancel" }));
      } catch {
      }
      if (!mountedRef.current) return;
      updateStatus("error");
      setErrorMsg(tRef.current("voice.micDenied"));
      return;
    }
    if (!mountedRef.current) {
      try {
        stream.getTracks().forEach((track) => track.stop());
      } catch {
      }
      return;
    }
    let audioContext;
    try {
      audioContext = new AudioCtor({ sampleRate: 16e3 });
      if (audioContext.state === "suspended") await audioContext.resume().catch(() => {
      });
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      const sink = audioContext.createGain();
      sink.gain.value = 0;
      const resample = Math.abs(audioContext.sampleRate - 16e3) < 1 ? null : createResampler(audioContext.sampleRate, 16e3);
      const gate = createSilenceGate({ sampleRate: audioContext.sampleRate });
      processor.onaudioprocess = (event) => {
        if (socketRef.current?.readyState !== 1) return;
        const raw = event.inputBuffer.getChannelData(0);
        if (raw.length === 0 || !gate.process(raw)) return;
        let samples = raw;
        if (resample) samples = resample(raw);
        if (samples.length === 0) return;
        try {
          socketRef.current.send(JSON.stringify({ type: "audio", audio: floatToPcm16Base64(samples) }));
        } catch {
        }
      };
      source.connect(processor);
      processor.connect(sink);
      sink.connect(audioContext.destination);
      const startAt = Date.now();
      const timer = setInterval(() => {
        const elapsed = Date.now() - startAt;
        if (mountedRef.current) setSeconds(Math.min(30, Math.floor(elapsed / 1e3)));
        if (elapsed >= 3e4) {
          showInfo(tRef.current("voice.recordingTooLong"));
          void stopRecording();
        }
      }, 250);
      recordingRef.current = { stream, source, processor, sink, context: audioContext, timer, sentStop: false };
      updateStatus("listening");
    } catch {
      try {
        audioContext?.close();
      } catch {
      }
      try {
        stream.getTracks().forEach((track) => track.stop());
      } catch {
      }
      if (!mountedRef.current) return;
      updateStatus("error");
      setErrorMsg(tRef.current("voice.micUnsupported"));
    }
  }
  async function stopRecording() {
    const recording = recordingRef.current;
    if (!recording || recording.sentStop) return;
    recording.sentStop = true;
    cleanupMic();
    updateStatus("processing");
    let transcriptPromise;
    try {
      transcriptPromise = waitFor("transcript", 32e3);
      socketRef.current?.send(JSON.stringify({ type: "stop" }));
    } catch {
      if (!mountedRef.current) return;
      updateStatus("error");
      setErrorMsg(tRef.current("voice.connectionFailed"));
      return;
    }
    try {
      const text = String(await transcriptPromise ?? "").trim();
      if (!mountedRef.current) return;
      setPartial("");
      if (!text) {
        updateStatus("error");
        setErrorMsg(tRef.current("voice.empty"));
        return;
      }
      setTranscript(text);
      updateStatus("idle");
      const submit = submitTranscriptRef?.current;
      const result = typeof submit === "function" ? await submit(text) : "locked";
      if (result === "sent") showInfo(tRef.current("voice.sent"));
      else if (result === "steered") showInfo(tRef.current("voice.steered"));
      else if (result === "drafted") showInfo(tRef.current("voice.drafted"));
      else if (result === "locked") showInfo(tRef.current("voice.locked"));
      else if (result === "error") showInfo(tRef.current("voice.sendFailed"));
    } catch (error) {
      if (!mountedRef.current) return;
      updateStatus("error");
      setErrorMsg(error instanceof Error ? error.message : tRef.current("voice.connectionFailed"));
    }
  }
  const toggleAutoSpeak = async () => {
    const next = !autoSpeak;
    try {
      const saved = await client.call("voice.config.set", { patch: { autoSpeak: next } });
      setConfig(saved);
      if (!next) {
        stopPlayback();
        if (statusRef.current === "speaking") updateStatus("idle");
      }
    } catch (error) {
      showInfo(t("voice.config.error").replace("{message}", error instanceof Error ? error.message : String(error)));
    }
  };
  (0, import_react7.useEffect)(() => {
    mountedRef.current = true;
    ensureSocket().catch(() => {
    });
    return () => {
      mountedRef.current = false;
      cleanupMic();
      stopPlayback();
      rejectPending(new Error("voice console closed"));
      if (infoTimerRef.current) clearTimeout(infoTimerRef.current);
      const ws = socketRef.current;
      socketRef.current = null;
      try {
        ws?.close();
      } catch {
      }
      try {
        playbackRef.current.context?.close();
      } catch {
      }
      playbackRef.current.context = null;
    };
  }, []);
  (0, import_react7.useEffect)(() => {
    if (socketRef.current?.readyState === 1) {
      try {
        socketRef.current.send(JSON.stringify({ type: "preference", autoSpeak }));
      } catch {
      }
    }
    if (!autoSpeak) {
      stopPlayback();
      if (statusRef.current === "speaking") updateStatus("idle");
    }
  }, [autoSpeak]);
  const busy = status === "connecting" || status === "processing";
  const listening = status === "listening";
  const providerName = config?.transcription === "bailian" ? config.model || "Qwen Omni" : t("voice.provider.deepseekShort");
  let liveText = "";
  if (status === "error") liveText = errorMsg || t("error.generic");
  else if (status === "listening") liveText = `${t("voice.listening")} \xB7 ${seconds}s \xB7 ${t("voice.stopHint")}`;
  else if (status === "connecting") liveText = t("voice.connecting");
  else if (status === "processing") liveText = t("voice.processing");
  else if (status === "speaking") liveText = t("voice.speaking");
  else if (info) liveText = info;
  const liveDetail = partial || (status === "processing" || status === "error" ? transcript : "");
  const showLive = Boolean(liveText);
  const autoSpeakLabel = `${t("voice.autoSpeak")} \xB7 ${autoSpeak ? t("voice.on") : t("voice.off")}`;
  return /* @__PURE__ */ (0, import_react7.createElement)("section", { className: `dsh-wb-interaction is-${status}`, "aria-label": t("voice.console.aria") }, /* @__PURE__ */ (0, import_react7.createElement)("div", { className: "dsh-wb-interaction-row" }, /* @__PURE__ */ (0, import_react7.createElement)(
    "button",
    {
      type: "button",
      className: `dsh-wb-mic ${listening ? "is-listening" : ""} ${busy ? "is-busy" : ""}`,
      onClick: () => {
        void startRecording();
      },
      disabled: busy,
      "aria-label": listening ? t("voice.stop") : t("voice.start"),
      title: `${listening ? t("voice.stop") : t("voice.start")} \xB7 ${providerName}`
    },
    listening ? /* @__PURE__ */ (0, import_react7.createElement)(Icon, { name: "stop", size: 19, strokeWidth: 2 }) : /* @__PURE__ */ (0, import_react7.createElement)(Icon, { name: "mic", size: 20, strokeWidth: 1.9 }),
    listening && /* @__PURE__ */ (0, import_react7.createElement)("span", { className: "dsh-wb-mic-ring", "aria-hidden": "true" })
  ), /* @__PURE__ */ (0, import_react7.createElement)(BoardComposer, { t, client, running, inputActions, useInput }), /* @__PURE__ */ (0, import_react7.createElement)("div", { className: "dsh-wb-dock-actions" }, /* @__PURE__ */ (0, import_react7.createElement)(
    "button",
    {
      type: "button",
      className: `dsh-wb-icon-btn dsh-wb-autoread-btn ${autoSpeak ? "is-on" : ""}`,
      onClick: () => {
        void toggleAutoSpeak();
      },
      "aria-pressed": autoSpeak,
      "aria-label": autoSpeakLabel,
      title: autoSpeakLabel
    },
    /* @__PURE__ */ (0, import_react7.createElement)(Icon, { name: "volume", size: 17 })
  ), /* @__PURE__ */ (0, import_react7.createElement)(
    "button",
    {
      type: "button",
      className: "dsh-wb-icon-btn dsh-wb-voice-settings-btn",
      onClick: onOpenSettings,
      "aria-label": t("voice.settings"),
      title: t("voice.settings")
    },
    /* @__PURE__ */ (0, import_react7.createElement)(Icon, { name: "settings", size: 17 })
  ))), showLive && /* @__PURE__ */ (0, import_react7.createElement)("div", { className: `dsh-wb-voice-live is-${status}`, role: "status", "aria-live": "polite" }, listening && /* @__PURE__ */ (0, import_react7.createElement)("span", { className: "dsh-wb-bars", "aria-hidden": "true" }, /* @__PURE__ */ (0, import_react7.createElement)("i", null), /* @__PURE__ */ (0, import_react7.createElement)("i", null), /* @__PURE__ */ (0, import_react7.createElement)("i", null), /* @__PURE__ */ (0, import_react7.createElement)("i", null), /* @__PURE__ */ (0, import_react7.createElement)("i", null)), /* @__PURE__ */ (0, import_react7.createElement)("span", { className: "dsh-wb-voice-live-text" }, liveText), liveDetail && /* @__PURE__ */ (0, import_react7.createElement)("span", { className: "dsh-wb-voice-live-detail" }, liveDetail)));
}

// client/src/VoiceSettings.jsx
var import_react8 = require("react");
function keyStatusKey(config) {
  if (config?.apiKeySource === "stored") return "voice.keySource.stored";
  if (config?.apiKeySource === "env") return "voice.keySource.env";
  return "voice.keySource.none";
}
function VoiceSettings({ t, client, config, onConfig, onClose }) {
  const panelRef = (0, import_react8.useRef)(null);
  const [transcription, setTranscription] = (0, import_react8.useState)("deepseek");
  const [model, setModel] = (0, import_react8.useState)("qwen3.8-omni-flash-realtime");
  const [region, setRegion] = (0, import_react8.useState)("cn-beijing");
  const [workspaceId, setWorkspaceId] = (0, import_react8.useState)("");
  const [endpoint, setEndpoint] = (0, import_react8.useState)("");
  const [apiKey, setApiKey] = (0, import_react8.useState)("");
  const [saving, setSaving] = (0, import_react8.useState)(false);
  const [notice, setNotice] = (0, import_react8.useState)(null);
  const [advancedOpen, setAdvancedOpen] = (0, import_react8.useState)(Boolean(config?.endpoint));
  (0, import_react8.useEffect)(() => {
    if (!config) return;
    setTranscription(config.transcription === "bailian" ? "bailian" : "deepseek");
    setModel(config.model || "qwen3.8-omni-flash-realtime");
    setRegion(config.region || "cn-beijing");
    setWorkspaceId(config.workspaceId || "");
    setEndpoint(config.endpoint || "");
    setAdvancedOpen(Boolean(config.endpoint));
  }, [config?.model, config?.region, config?.workspaceId, config?.endpoint, config?.apiKeySource, config?.transcription]);
  (0, import_react8.useEffect)(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, []);
  const save = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setNotice(null);
    try {
      const trimmedKey = apiKey.trim();
      const isDeepSeek = transcription !== "bailian";
      if (trimmedKey && !isDeepSeek) await client.call("voice.key.set", { apiKey: trimmedKey });
      const next = await client.call("voice.config.set", {
        patch: {
          transcription,
          model: model.trim(),
          region,
          workspaceId: workspaceId.trim(),
          endpoint: endpoint.trim(),
          autoSpeak: config?.autoSpeak ?? true
        }
      });
      setApiKey("");
      onConfig(next);
      const incomplete = !isDeepSeek && !endpoint.trim() && !workspaceId.trim();
      setNotice({
        level: incomplete ? "warn" : "ok",
        key: incomplete ? "voice.config.savedIncomplete" : trimmedKey ? "voice.key.saved" : "voice.config.saved"
      });
    } catch (error) {
      setNotice({ level: "error", text: t("voice.config.error").replace("{message}", error instanceof Error ? error.message : String(error)) });
    } finally {
      setSaving(false);
    }
  };
  const clearKey = async () => {
    if (saving) return;
    setSaving(true);
    setNotice(null);
    try {
      const next = await client.call("voice.key.clear", {});
      setApiKey("");
      onConfig(next);
      setNotice({ level: "ok", key: "voice.key.removed" });
    } catch (error) {
      setNotice({ level: "error", text: t("voice.config.error").replace("{message}", error instanceof Error ? error.message : String(error)) });
    } finally {
      setSaving(false);
    }
  };
  const placeholder = config?.apiKeySource === "stored" ? t("voice.apiKey.placeholderStored") : config?.apiKeySource === "env" ? t("voice.apiKey.placeholderEnv") : t("voice.apiKey.placeholderEmpty");
  return /* @__PURE__ */ (0, import_react8.createElement)("aside", { ref: panelRef, className: "dsh-wb-settings", "aria-label": t("voice.settings"), tabIndex: -1 }, /* @__PURE__ */ (0, import_react8.createElement)("div", { className: "dsh-wb-settings-head" }, /* @__PURE__ */ (0, import_react8.createElement)("div", null, /* @__PURE__ */ (0, import_react8.createElement)("div", { className: "dsh-wb-settings-kicker" }, t("voice.title")), /* @__PURE__ */ (0, import_react8.createElement)("h2", null, t("voice.settings"))), /* @__PURE__ */ (0, import_react8.createElement)("button", { type: "button", className: "dsh-wb-icon-btn", onClick: onClose, "aria-label": t("voice.closeSettings"), title: t("voice.closeSettings") }, /* @__PURE__ */ (0, import_react8.createElement)(Icon, { name: "close", size: 17 }))), /* @__PURE__ */ (0, import_react8.createElement)("form", { className: "dsh-wb-form", onSubmit: save }, /* @__PURE__ */ (0, import_react8.createElement)("label", { className: "dsh-wb-field" }, /* @__PURE__ */ (0, import_react8.createElement)("span", null, t("voice.provider")), /* @__PURE__ */ (0, import_react8.createElement)("select", { value: transcription, onChange: (event) => setTranscription(event.target.value) }, /* @__PURE__ */ (0, import_react8.createElement)("option", { value: "deepseek" }, t("voice.provider.deepseek")), /* @__PURE__ */ (0, import_react8.createElement)("option", { value: "bailian" }, t("voice.provider.bailian"))), /* @__PURE__ */ (0, import_react8.createElement)("small", null, t("voice.provider.help"))), transcription !== "bailian" ? /* @__PURE__ */ (0, import_react8.createElement)(import_react8.Fragment, null, /* @__PURE__ */ (0, import_react8.createElement)("div", { className: `dsh-wb-audio-status ${config?.deepseekSttReady ? "" : "is-warn"}` }, /* @__PURE__ */ (0, import_react8.createElement)(Icon, { name: "wave", size: 15 }), /* @__PURE__ */ (0, import_react8.createElement)("span", null, config?.deepseekSttReady ? t("voice.deepseek.ready") : config?.deepseekSttMessage || t("voice.deepseek.unavailable"))), /* @__PURE__ */ (0, import_react8.createElement)("p", { className: "dsh-wb-fineprint" }, t("voice.deepseek.help"))) : /* @__PURE__ */ (0, import_react8.createElement)(import_react8.Fragment, null, /* @__PURE__ */ (0, import_react8.createElement)("label", { className: "dsh-wb-field" }, /* @__PURE__ */ (0, import_react8.createElement)("span", null, t("voice.model")), /* @__PURE__ */ (0, import_react8.createElement)(
    "input",
    {
      type: "text",
      value: model,
      onChange: (event) => setModel(event.target.value),
      spellCheck: false,
      autoCapitalize: "off",
      autoComplete: "off"
    }
  ), /* @__PURE__ */ (0, import_react8.createElement)("small", null, t("voice.model.help"))), /* @__PURE__ */ (0, import_react8.createElement)("div", { className: "dsh-wb-field-row" }, /* @__PURE__ */ (0, import_react8.createElement)("label", { className: "dsh-wb-field" }, /* @__PURE__ */ (0, import_react8.createElement)("span", null, t("voice.region")), /* @__PURE__ */ (0, import_react8.createElement)("select", { value: region, onChange: (event) => setRegion(event.target.value) }, /* @__PURE__ */ (0, import_react8.createElement)("option", { value: "cn-beijing" }, t("voice.region.cn")), /* @__PURE__ */ (0, import_react8.createElement)("option", { value: "ap-southeast-1" }, t("voice.region.sg")))), /* @__PURE__ */ (0, import_react8.createElement)("label", { className: "dsh-wb-field" }, /* @__PURE__ */ (0, import_react8.createElement)("span", null, t("voice.workspace")), /* @__PURE__ */ (0, import_react8.createElement)(
    "input",
    {
      type: "text",
      value: workspaceId,
      onChange: (event) => setWorkspaceId(event.target.value),
      placeholder: t("voice.workspace.placeholder"),
      spellCheck: false,
      autoCapitalize: "off",
      autoComplete: "off"
    }
  ))), /* @__PURE__ */ (0, import_react8.createElement)("small", { className: "dsh-wb-field-help" }, t("voice.workspace.help")), /* @__PURE__ */ (0, import_react8.createElement)("label", { className: "dsh-wb-field" }, /* @__PURE__ */ (0, import_react8.createElement)("span", null, t("voice.apiKey")), /* @__PURE__ */ (0, import_react8.createElement)("div", { className: "dsh-wb-secret" }, /* @__PURE__ */ (0, import_react8.createElement)(Icon, { name: "lock", size: 15 }), /* @__PURE__ */ (0, import_react8.createElement)(
    "input",
    {
      type: "password",
      value: apiKey,
      onChange: (event) => setApiKey(event.target.value),
      placeholder,
      autoComplete: "new-password",
      spellCheck: false
    }
  )), /* @__PURE__ */ (0, import_react8.createElement)("small", null, t("voice.apiKey.help"))), /* @__PURE__ */ (0, import_react8.createElement)("div", { className: "dsh-wb-key-row" }, /* @__PURE__ */ (0, import_react8.createElement)("span", { className: `dsh-wb-key-status ${config?.apiKeySource === "none" ? "is-missing" : "is-ready"}` }, /* @__PURE__ */ (0, import_react8.createElement)("span", { className: "dsh-wb-dot" }), t(keyStatusKey(config))), config?.hasStoredKey && /* @__PURE__ */ (0, import_react8.createElement)("button", { type: "button", className: "dsh-wb-link-btn", onClick: clearKey, disabled: saving }, t("voice.clearKey"))), /* @__PURE__ */ (0, import_react8.createElement)(
    "button",
    {
      type: "button",
      className: "dsh-wb-disclosure",
      "aria-expanded": advancedOpen,
      onClick: () => setAdvancedOpen((open) => !open)
    },
    /* @__PURE__ */ (0, import_react8.createElement)(Icon, { name: "chevron", size: 14 }),
    /* @__PURE__ */ (0, import_react8.createElement)("span", null, t("voice.advanced"))
  ), advancedOpen && /* @__PURE__ */ (0, import_react8.createElement)("label", { className: "dsh-wb-field" }, /* @__PURE__ */ (0, import_react8.createElement)("span", null, t("voice.endpoint")), /* @__PURE__ */ (0, import_react8.createElement)(
    "input",
    {
      type: "text",
      value: endpoint,
      onChange: (event) => setEndpoint(event.target.value),
      placeholder: t("voice.endpoint.placeholder"),
      spellCheck: false,
      autoCapitalize: "off",
      autoComplete: "off"
    }
  ), /* @__PURE__ */ (0, import_react8.createElement)("small", null, t("voice.endpoint.help"))), config?.endpointPreview && /* @__PURE__ */ (0, import_react8.createElement)("div", { className: "dsh-wb-endpoint" }, /* @__PURE__ */ (0, import_react8.createElement)("span", null, t("voice.endpoint")), /* @__PURE__ */ (0, import_react8.createElement)("code", null, config.endpointPreview))), /* @__PURE__ */ (0, import_react8.createElement)("div", { className: "dsh-wb-audio-status" }, /* @__PURE__ */ (0, import_react8.createElement)(Icon, { name: "volume", size: 15 }), /* @__PURE__ */ (0, import_react8.createElement)("span", null, config?.ttsReady ? t("voice.tts.ready") : t("voice.tts.fallback"))), notice && /* @__PURE__ */ (0, import_react8.createElement)("div", { className: `dsh-wb-notice ${notice.level === "error" ? "is-error" : "is-ok"}`, role: "status", "aria-live": "polite" }, notice.key ? t(notice.key) : notice.text), /* @__PURE__ */ (0, import_react8.createElement)("button", { type: "submit", className: "dsh-wb-primary-btn", disabled: saving }, saving ? t("voice.saving") : t("voice.save")), /* @__PURE__ */ (0, import_react8.createElement)("p", { className: "dsh-wb-fineprint" }, t("voice.modelNote")), /* @__PURE__ */ (0, import_react8.createElement)("p", { className: "dsh-wb-fineprint" }, t("voice.privacy"))));
}

// client/src/LiveTeacher.jsx
var import_react9 = require("react");
var STATUS_KEYS = {
  idle: "live.status.idle",
  thinking: "live.status.thinking",
  drawing: "live.status.drawing",
  explaining: "live.status.explaining",
  done: "live.status.done",
  paused: "live.status.paused",
  error: "live.status.error"
};
var HINT_KEYS = {
  idle: "live.idleHint",
  thinking: "live.thinkingHint",
  drawing: "live.drawingHint",
  explaining: "live.explainingHint",
  done: "live.doneHint",
  paused: "live.pausedHint",
  error: "live.errorHint"
};
var WORKING_PHASES = /* @__PURE__ */ new Set(["thinking", "drawing", "explaining"]);
function compactLine(text, max = 180) {
  const line = String(text ?? "").split("\n").map((part) => part.trim()).filter(Boolean).pop() ?? "";
  if (line.length <= max) return line;
  return `${line.slice(0, max - 1)}\u2026`;
}
function phaseIcon(phase) {
  if (phase === "drawing") return "pen";
  if (phase === "explaining") return "send";
  if (phase === "paused") return "stop";
  return "sparkle";
}
function EffortSelect({ t, client, running }) {
  const [model, setModel] = (0, import_react9.useState)(null);
  const [busy, setBusy] = (0, import_react9.useState)(false);
  const [error, setError] = (0, import_react9.useState)("");
  (0, import_react9.useEffect)(() => {
    const abort = new AbortController();
    client.call("effort.get", { sessionId: client.sessionId }, abort.signal).then((value) => {
      if (!abort.signal.aborted) setModel(value);
    }).catch(() => {
    });
    return () => abort.abort();
  }, [client]);
  if (!model?.choices?.includes("low")) return null;
  const change = async (event) => {
    if (event.target.value === "once") {
      client.setQuickStart(model);
      return;
    }
    client.setQuickStart(null);
    setBusy(true);
    setError("");
    try {
      setModel(await client.call("effort.set", {
        sessionId: client.sessionId,
        provider: model.provider,
        model: model.model,
        effort: event.target.value
      }));
    } catch (error2) {
      setError(error2 instanceof Error ? error2.message : String(error2));
    } finally {
      setBusy(false);
    }
  };
  return /* @__PURE__ */ (0, import_react9.createElement)("label", { className: "dsh-wb-effort", title: t("live.effortHint") }, /* @__PURE__ */ (0, import_react9.createElement)("select", { value: client.state.quickStart || client.state.fastTurn && running ? "once" : model.effort, onChange: change, disabled: busy || client.state.fastTurn && running, "aria-label": t("live.effortHint") }, model.choices.includes("off") && /* @__PURE__ */ (0, import_react9.createElement)("option", { value: "once", disabled: running && !client.canPreempt() }, t("live.once")), /* @__PURE__ */ (0, import_react9.createElement)("option", { value: "" }, t("live.default")), model.choices.map((choice) => /* @__PURE__ */ (0, import_react9.createElement)("option", { key: choice, value: choice }, ["low", "high", "off", "max"].includes(choice) ? t(`live.${choice}`) : choice))), error && /* @__PURE__ */ (0, import_react9.createElement)("span", { role: "alert" }, error));
}
function LiveTeacher({
  t,
  client,
  live,
  preview,
  running,
  expanded,
  onToggle,
  onInterrupt,
  interrupting,
  error,
  onAdvance,
  advancing,
  progress
}) {
  const scrollRef = (0, import_react9.useRef)(null);
  const steps = Array.isArray(live?.steps) ? live.steps : [];
  let phase = live?.phase || "idle";
  if (running && (phase === "idle" || phase === "done")) phase = "thinking";
  if (!STATUS_KEYS[phase]) phase = "idle";
  const working = WORKING_PHASES.has(phase) || Boolean(running || live?.running) && phase !== "paused";
  const canPause = Boolean(running || live?.running) && phase !== "paused";
  const activeIndex = steps.findIndex((item) => item.status === "active");
  const doneCount = steps.filter((item) => item.status === "done").length;
  const stepIndex = live?.step?.index ?? (activeIndex >= 0 ? activeIndex + 1 : steps.length > 0 && doneCount === steps.length ? steps.length : null);
  const currentTitle = preview?.lesson ? preview.text.split("\n")[0] : live?.step?.title;
  const say = preview?.lesson ? preview.text.split("\n")[1] || t("live.writing") : String(live?.say ?? "").trim();
  const reply = String(live?.reply ?? "").trim();
  const ticker = live?.draftSay || phase === "paused" && t("live.pausedHint") || phase === "explaining" && compactLine(reply) || say || compactLine(reply) || phase === "thinking" && compactLine(live?.lastUserMessage, 85) || t(HINT_KEYS[phase] || HINT_KEYS.idle);
  const statusText = progress ? t("activity." + progress) : live?.draftSay ? t("live.status.explaining") : live?.question ? t("live.yourTurn") : preview ? t("live.preview") : t(STATUS_KEYS[phase]);
  const stepStatusLabel = (status, paused) => {
    if (paused && status === "active") return t("live.stepPaused");
    if (status === "done") return t("live.stepDone");
    if (status === "active") return t("live.stepActive");
    return t("live.stepPending");
  };
  (0, import_react9.useEffect)(() => {
    if (!expanded || !scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [expanded, say, reply, phase]);
  return /* @__PURE__ */ (0, import_react9.createElement)(
    "section",
    {
      className: `dsh-wb-live is-${phase} ${working ? "is-working" : ""} ${expanded ? "is-expanded" : ""}`,
      "aria-label": t("live.aria")
    },
    /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-bar" }, /* @__PURE__ */ (0, import_react9.createElement)("span", { className: "dsh-wb-live-orb", "aria-hidden": "true" }, /* @__PURE__ */ (0, import_react9.createElement)(Icon, { name: phaseIcon(phase), size: 15 })), /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-copy" }, /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-meta" }, /* @__PURE__ */ (0, import_react9.createElement)("strong", { className: "dsh-wb-live-status", role: "status", "aria-live": "polite" }, statusText), working && !live?.question && /* @__PURE__ */ (0, import_react9.createElement)("span", { className: "dsh-wb-live-pulse", "aria-hidden": "true" }), stepIndex && !preview && /* @__PURE__ */ (0, import_react9.createElement)("span", { className: "dsh-wb-live-count" }, t("live.step").replace("{index}", String(stepIndex))), client.state.firstInkMs != null && /* @__PURE__ */ (0, import_react9.createElement)("span", { className: "dsh-wb-live-count" }, t("live.inkTime"), " ", (client.state.firstInkMs / 1e3).toFixed(2), " s"), currentTitle && /* @__PURE__ */ (0, import_react9.createElement)("span", { className: "dsh-wb-live-step" }, currentTitle)), /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-say", "aria-live": "polite", title: ticker }, ticker)), /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-actions" }, /* @__PURE__ */ (0, import_react9.createElement)("label", { className: "dsh-wb-effort", title: t("live.imageHint") }, /* @__PURE__ */ (0, import_react9.createElement)("select", { value: client.state.imageMode, onChange: (e) => client.setImageMode(e.target.value), "aria-label": t("live.imageHint") }, /* @__PURE__ */ (0, import_react9.createElement)("option", { value: "auto" }, t("live.autoImage")), /* @__PURE__ */ (0, import_react9.createElement)("option", { value: "always" }, t("live.alwaysImage")), /* @__PURE__ */ (0, import_react9.createElement)("option", { value: "off" }, t("live.noImage")))), /* @__PURE__ */ (0, import_react9.createElement)(EffortSelect, { t, client, running: working }), onAdvance && /* @__PURE__ */ (0, import_react9.createElement)("button", { type: "button", className: "dsh-wb-live-toggle is-next", disabled: advancing, onClick: onAdvance }, t("live.next")), canPause && /* @__PURE__ */ (0, import_react9.createElement)(
      "button",
      {
        type: "button",
        className: "dsh-wb-live-stop",
        onClick: onInterrupt,
        disabled: Boolean(interrupting),
        "aria-label": interrupting ? t("live.pausing") : t("live.pause"),
        title: t("live.pauseHint")
      },
      /* @__PURE__ */ (0, import_react9.createElement)(Icon, { name: "stop", size: 13 }),
      /* @__PURE__ */ (0, import_react9.createElement)("span", null, interrupting ? t("live.pausing") : t("live.pause"))
    ), /* @__PURE__ */ (0, import_react9.createElement)(
      "button",
      {
        type: "button",
        className: "dsh-wb-live-toggle",
        onClick: onToggle,
        "aria-expanded": expanded,
        "aria-controls": "dsh-wb-live-panel",
        "aria-label": expanded ? t("live.collapse") : t("live.expand")
      },
      /* @__PURE__ */ (0, import_react9.createElement)("span", null, expanded ? t("live.collapse") : t("live.expand")),
      /* @__PURE__ */ (0, import_react9.createElement)(Icon, { name: "chevron", size: 13 })
    ))),
    expanded && /* @__PURE__ */ (0, import_react9.createElement)("div", { id: "dsh-wb-live-panel", className: "dsh-wb-live-panel" }, error && /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-alert", role: "alert" }, error), live?.lastUserMessage && /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-user" }, /* @__PURE__ */ (0, import_react9.createElement)("span", { className: "dsh-wb-live-user-label" }, t("live.youSaid")), /* @__PURE__ */ (0, import_react9.createElement)("p", null, live.lastUserMessage)), /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-grid" }, /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-steps-block" }, /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-label" }, t("live.steps")), steps.length > 0 ? /* @__PURE__ */ (0, import_react9.createElement)("ol", { className: "dsh-wb-live-steps" }, steps.map((item, index) => {
      const status = item.status === "active" && phase === "paused" ? "paused" : item.status;
      return /* @__PURE__ */ (0, import_react9.createElement)("li", { key: `${item.title}-${index}`, className: `is-${status}` }, /* @__PURE__ */ (0, import_react9.createElement)("span", { className: "dsh-wb-live-step-marker", "aria-hidden": "true" }, item.status === "done" ? /* @__PURE__ */ (0, import_react9.createElement)(Icon, { name: "check", size: 11 }) : null), /* @__PURE__ */ (0, import_react9.createElement)("span", null, item.title), /* @__PURE__ */ (0, import_react9.createElement)("span", { className: "dsh-wb-live-sr" }, stepStatusLabel(item.status, phase === "paused")));
    })) : /* @__PURE__ */ (0, import_react9.createElement)("p", { className: "dsh-wb-live-empty" }, working ? t("live.planning") : t("live.noSteps"))), /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-thought-block" }, /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-label" }, /* @__PURE__ */ (0, import_react9.createElement)("span", null, t("live.reason")), working && !live?.question && /* @__PURE__ */ (0, import_react9.createElement)("span", { className: "dsh-wb-live-live-tag" }, t("live.liveTag"))), /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-stream", ref: scrollRef }, say ? /* @__PURE__ */ (0, import_react9.createElement)("p", { className: "dsh-wb-live-thought" }, say) : /* @__PURE__ */ (0, import_react9.createElement)("p", { className: "dsh-wb-live-empty" }, t("live.reasonHint")), reply && /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-reply-block" }, /* @__PURE__ */ (0, import_react9.createElement)("div", { className: "dsh-wb-live-reply-label" }, t("live.reply")), /* @__PURE__ */ (0, import_react9.createElement)("p", { className: "dsh-wb-live-reply" }, reply))))), /* @__PURE__ */ (0, import_react9.createElement)("p", { className: "dsh-wb-live-note" }, t("live.processNote")))
  );
}

// client/src/WhiteboardOverlay.jsx
var DEFAULT_VOICE_CONFIG = {
  transcription: "deepseek",
  model: "qwen3.8-omni-flash-realtime",
  region: "cn-beijing",
  workspaceId: "",
  endpoint: "",
  autoSpeak: true,
  hasApiKey: false,
  apiKeySource: "none",
  hasStoredKey: false,
  ttsReady: false,
  deepseekSttReady: false,
  deepseekSttMessage: "",
  endpointPreview: ""
};
function WhiteboardOverlay({
  client,
  board,
  live,
  running,
  t,
  onClose,
  transcriptSubmitRef,
  inputActions,
  useInput,
  fileActions
}) {
  const [tool, setTool] = (0, import_react10.useState)("select");
  const [color, setColor] = (0, import_react10.useState)("blue");
  const [selection, setSelection] = (0, import_react10.useState)([]);
  const [editingId, setEditingId] = (0, import_react10.useState)(null);
  const [, setHistoryTick] = (0, import_react10.useState)(0);
  const [confirmClear, setConfirmClear] = (0, import_react10.useState)(false);
  const [editingTitle, setEditingTitle] = (0, import_react10.useState)(false);
  const [titleDraft, setTitleDraft] = (0, import_react10.useState)(board?.title ?? "");
  const [zoomScale, setZoomScale] = (0, import_react10.useState)(0.5);
  const [showSettings, setShowSettings] = (0, import_react10.useState)(false);
  const [showMemory, setShowMemory] = (0, import_react10.useState)(false);
  const [fullscreen, setFullscreen] = (0, import_react10.useState)(false);
  const [fullscreenNotice, setFullscreenNotice] = (0, import_react10.useState)("");
  const fullscreenPending = (0, import_react10.useRef)(false);
  const [exportSnapshot, setExportSnapshot] = (0, import_react10.useState)(null);
  const [liveExpanded, setLiveExpanded] = (0, import_react10.useState)(false);
  const [interrupting, setInterrupting] = (0, import_react10.useState)(false);
  const [liveActionError, setLiveActionError] = (0, import_react10.useState)("");
  const interruptingRef = (0, import_react10.useRef)(false);
  const [advancing, setAdvancing] = (0, import_react10.useState)(false);
  const [memory, setMemory] = (0, import_react10.useState)(null);
  const [memoryError, setMemoryError] = (0, import_react10.useState)(null);
  const [memoryCopied, setMemoryCopied] = (0, import_react10.useState)(false);
  const [voiceConfig, setVoiceConfig] = (0, import_react10.useState)(null);
  const canvasRef = (0, import_react10.useRef)(null);
  const dialogRef = (0, import_react10.useRef)(null);
  const titleInputRef = (0, import_react10.useRef)(null);
  const historyRef = (0, import_react10.useRef)({ undo: [], redo: [] });
  const previousFocusRef = (0, import_react10.useRef)(null);
  const clearTimerRef = (0, import_react10.useRef)(null);
  const memoryCopyTimerRef = (0, import_react10.useRef)(null);
  const viewReportTimerRef = (0, import_react10.useRef)(null);
  const lastReportedViewRef = (0, import_react10.useRef)({ region: -1, scale: 0 });
  (0, import_react10.useEffect)(() => {
    const dialog = dialogRef.current;
    const sync = () => setFullscreen(document.fullscreenElement === dialog);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  (0, import_react10.useEffect)(() => {
    if (!fullscreenNotice) return;
    const timer = setTimeout(() => setFullscreenNotice(""), 4200);
    return () => clearTimeout(timer);
  }, [fullscreenNotice]);
  const toggleFullscreen = async () => {
    const dialog = dialogRef.current;
    if (!dialog || fullscreenPending.current) return;
    const exiting = document.fullscreenElement === dialog;
    fullscreenPending.current = true;
    setFullscreenNotice("");
    try {
      if (exiting) await document.exitFullscreen();
      else await dialog.requestFullscreen({ navigationUI: "hide" });
    } catch {
      setFullscreenNotice(exiting ? "board.exitFullscreenHint" : "board.fullscreenHint");
    } finally {
      fullscreenPending.current = false;
    }
  };
  const commit = (0, import_react10.useCallback)(async (ops, undoOps, redoOps) => {
    try {
      await client.mutate(ops);
      if (Array.isArray(undoOps) && undoOps.length > 0) {
        historyRef.current.undo.push({ undo: undoOps, redo: Array.isArray(redoOps) ? redoOps : [] });
        historyRef.current.redo = [];
        setHistoryTick((value) => value + 1);
      }
      return true;
    } catch {
      return false;
    }
  }, [client]);
  const undo = (0, import_react10.useCallback)(async () => {
    const entry = historyRef.current.undo.pop();
    if (!entry) return;
    try {
      await client.mutate(entry.undo, { lenient: true });
      historyRef.current.redo.push(entry);
      setSelection([]);
      setEditingId(null);
      setHistoryTick((value) => value + 1);
    } catch {
      historyRef.current.undo.push(entry);
    }
  }, [client]);
  const redo = (0, import_react10.useCallback)(async () => {
    const entry = historyRef.current.redo.pop();
    if (!entry) return;
    try {
      await client.mutate(entry.redo, { lenient: true });
      historyRef.current.undo.push(entry);
      setSelection([]);
      setEditingId(null);
      setHistoryTick((value) => value + 1);
    } catch {
      historyRef.current.redo.push(entry);
    }
  }, [client]);
  const deleteSelection = (0, import_react10.useCallback)(async () => {
    if (selection.length === 0) return;
    const ids = [...selection];
    const wanted = new Set(ids);
    const removed = (board?.elements ?? []).filter((element) => wanted.has(element.id));
    if (removed.length === 0) return;
    setSelection([]);
    if (editingId && wanted.has(editingId)) setEditingId(null);
    await commit(
      [{ type: "delete", ids }],
      [{ type: "restore", elements: removed }],
      [{ type: "delete", ids }]
    );
  }, [board, commit, editingId, selection]);
  const refreshVoiceConfig = (0, import_react10.useCallback)(async () => {
    try {
      const config = await client.call("voice.config.get", {});
      setVoiceConfig(config);
      return config;
    } catch {
      return null;
    }
  }, [client]);
  const refreshMemory = (0, import_react10.useCallback)(async () => {
    try {
      const value = await client.call("memory.get", { sessionId: client.sessionId });
      setMemory(value);
      setMemoryError(null);
      return value;
    } catch (error) {
      setMemoryError(error instanceof Error ? error.message : String(error));
      return null;
    }
  }, [client]);
  const handleViewChange = (0, import_react10.useCallback)((view) => {
    if (!view || !Number.isFinite(view.cx) || !Number.isFinite(view.cy)) return;
    client.boardView = view;
    const last = lastReportedViewRef.current;
    if (viewReportTimerRef.current) clearTimeout(viewReportTimerRef.current);
    if (last && Math.abs((last.cx ?? 0) - view.cx) < 1 && Math.abs((last.cy ?? 0) - view.cy) < 1 && Math.abs((last.width ?? 0) - (view.width ?? 0)) < 1 && Math.abs((last.height ?? 0) - (view.height ?? 0)) < 1) return;
    viewReportTimerRef.current = setTimeout(() => {
      viewReportTimerRef.current = null;
      lastReportedViewRef.current = view;
      void client.call("view.set", {
        sessionId: client.sessionId,
        cx: view.cx,
        cy: view.cy,
        width: view.width,
        height: view.height,
        scale: view.scale
      }).catch(() => {
      });
    }, last.region === -1 ? 0 : 160);
  }, [client]);
  (0, import_react10.useEffect)(() => {
    const frame = requestAnimationFrame(() => {
      void client.call("selection.set", { sessionId: client.sessionId, ids: selection.slice(0, 12) }).catch(() => {
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [client, selection]);
  const focusBlank = (0, import_react10.useCallback)(() => {
    canvasRef.current?.focusBlank?.();
  }, []);
  const advance = async (hint = false) => {
    if (advancing) return;
    setAdvancing(true);
    setLiveActionError("");
    try {
      if (live?.reading) {
        await client.call("live.advance", { sessionId: client.sessionId });
      } else {
        const result = await client.sendMessage(t(hint ? "live.hintPrompt" : "live.continuePrompt"), running ? "steer" : "queue");
        if (!result?.ok) throw new Error(result?.error || t("error.generic"));
      }
    } catch (error) {
      setLiveExpanded(true);
      setLiveActionError(error instanceof Error ? error.message : String(error));
    } finally {
      setAdvancing(false);
    }
  };
  const handleInterrupt = (0, import_react10.useCallback)(async () => {
    if (interruptingRef.current) return;
    interruptingRef.current = true;
    setInterrupting(true);
    setLiveActionError("");
    try {
      await client.interrupt();
    } catch (error) {
      setLiveExpanded(true);
      setLiveActionError(
        t("live.interruptError").replace("{message}", error instanceof Error ? error.message : String(error))
      );
    } finally {
      interruptingRef.current = false;
      setInterrupting(false);
    }
  }, [client, t]);
  (0, import_react10.useEffect)(() => () => {
    if (viewReportTimerRef.current) clearTimeout(viewReportTimerRef.current);
  }, []);
  const closeVoiceSettings = () => {
    setShowSettings(false);
    requestAnimationFrame(() => {
      dialogRef.current?.querySelector(".dsh-wb-voice-settings-btn")?.focus?.({ preventScroll: true });
    });
  };
  const closeMemory = () => {
    setShowMemory(false);
    requestAnimationFrame(() => {
      dialogRef.current?.querySelector(".dsh-wb-memory-btn")?.focus?.({ preventScroll: true });
    });
  };
  const openMemory = () => {
    setShowSettings(false);
    setMemoryCopied(false);
    setShowMemory(true);
    void refreshMemory();
  };
  const copyMemoryPath = async () => {
    if (!memory?.storagePath) return;
    try {
      await navigator.clipboard.writeText(memory.storagePath);
      setMemoryCopied(true);
      if (memoryCopyTimerRef.current) clearTimeout(memoryCopyTimerRef.current);
      memoryCopyTimerRef.current = setTimeout(() => setMemoryCopied(false), 1800);
    } catch {
    }
  };
  (0, import_react10.useEffect)(() => {
    previousFocusRef.current = document.activeElement;
    const dialog = dialogRef.current;
    dialog?.focus({ preventScroll: true });
    void refreshVoiceConfig();
    const onKeyDown = (event) => {
      if (event.key !== "Tab" || !dialog || dialog.querySelector("dialog[open]")) return;
      const focusable = [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      if (memoryCopyTimerRef.current) clearTimeout(memoryCopyTimerRef.current);
      try {
        previousFocusRef.current?.focus?.({ preventScroll: true });
      } catch {
      }
    };
  }, [refreshVoiceConfig]);
  (0, import_react10.useEffect)(() => {
    const ids = new Set((board?.elements ?? []).map((element) => element.id));
    setSelection((previous) => {
      const next = previous.filter((id) => ids.has(id));
      return next.length === previous.length ? previous : next;
    });
    if (editingId && !ids.has(editingId)) setEditingId(null);
  }, [board?.revision]);
  (0, import_react10.useEffect)(() => {
    if (editingTitle) {
      const frame = requestAnimationFrame(() => {
        titleInputRef.current?.focus({ preventScroll: true });
        titleInputRef.current?.select();
      });
      return () => cancelAnimationFrame(frame);
    }
    return void 0;
  }, [editingTitle]);
  (0, import_react10.useEffect)(() => {
    if (!confirmClear) return void 0;
    clearTimerRef.current = setTimeout(() => setConfirmClear(false), 3200);
    return () => clearTimeout(clearTimerRef.current);
  }, [confirmClear]);
  (0, import_react10.useEffect)(() => {
    if (!showMemory) return void 0;
    void refreshMemory();
    const timer = setInterval(() => {
      void refreshMemory();
    }, 3e3);
    return () => clearInterval(timer);
  }, [showMemory, board?.revision, client.state.syncing, refreshMemory]);
  const handleToolChange = (next) => {
    if (next === tool) return;
    setTool(next);
    setEditingId(null);
    if (next !== "select" && next !== "hand") setSelection([]);
    if (next === "text") setColor("ink");
    else if (next === "sticky") setColor("amber");
    else if (["rect", "ellipse", "diamond", "arrow", "line", "pen"].includes(next) && color === "ink") setColor("blue");
  };
  const handleColorChange = async (next) => {
    setColor(next);
    if (selection.length === 0 || !board) return;
    const wanted = new Set(selection);
    const ops = [];
    const undos = [];
    const redos = [];
    for (const element of board.elements) {
      if (!wanted.has(element.id) || element.color === next || element.type === "figure") continue;
      ops.push({ type: "update", id: element.id, patch: { color: next } });
      undos.push({ type: "update", id: element.id, patch: { color: element.color } });
      redos.push({ type: "update", id: element.id, patch: { color: next } });
    }
    if (ops.length > 0) await commit(ops, undos, redos);
  };
  const handleClear = async () => {
    if (!board || board.elements.length === 0) return;
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    const removed = [...board.elements];
    setConfirmClear(false);
    setSelection([]);
    setEditingId(null);
    await commit(
      [{ type: "clear" }],
      [{ type: "restore", elements: removed }],
      [{ type: "clear" }]
    );
  };
  const startTitleEdit = () => {
    setTitleDraft(board?.title ?? "");
    setEditingTitle(true);
  };
  const commitTitle = async () => {
    if (!editingTitle) return;
    const next = titleDraft.trim();
    const previous = board?.title ?? "";
    setEditingTitle(false);
    if (!next || next === previous) {
      setTitleDraft(previous);
      return;
    }
    await commit(
      [{ type: "set_title", title: next }],
      [{ type: "set_title", title: previous }],
      [{ type: "set_title", title: next }]
    );
  };
  (0, import_react10.useEffect)(() => {
    const onKeyDown = (event) => {
      if (exportSnapshot || event.defaultPrevented || event.isComposing) return;
      const target = event.target;
      if (showSettings && event.key === "Escape") {
        event.preventDefault();
        closeVoiceSettings();
        return;
      }
      if (showMemory && event.key === "Escape") {
        event.preventDefault();
        closeMemory();
        return;
      }
      if (event.key === "Escape" && (fullscreen || event.repeat)) {
        event.preventDefault();
        if (!event.repeat && document.fullscreenElement === dialogRef.current) void toggleFullscreen();
        return;
      }
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key === "Escape") {
        if (confirmClear) {
          setConfirmClear(false);
          return;
        }
        if (showSettings) {
          closeVoiceSettings();
          return;
        }
        if (showMemory) {
          closeMemory();
          return;
        }
        if (selection.length > 0) {
          setSelection([]);
          return;
        }
        if (tool !== "select") {
          handleToolChange("select");
          return;
        }
        onClose();
        return;
      }
      const modifier = event.metaKey || event.ctrlKey;
      if (modifier && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) void redo();
        else void undo();
        return;
      }
      if (modifier && event.key.toLowerCase() === "y") {
        event.preventDefault();
        void redo();
        return;
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        if (selection.length > 0) {
          event.preventDefault();
          void deleteSelection();
        }
        return;
      }
      if (modifier || event.altKey) return;
      if (event.key.toLowerCase() === "f" && !event.shiftKey) {
        event.preventDefault();
        if (!event.repeat) void toggleFullscreen();
        return;
      }
      const matched = TOOLS.find((item) => item.key === event.key.toLowerCase());
      if (matched) {
        event.preventDefault();
        handleToolChange(matched.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });
  const progress = useActivityPhase(client, live, running, interrupting);
  if (!board) return null;
  const { activity } = client.state;
  const pending = activity && activity.stage !== "active";
  const visibleLive = pending ? { phase: "thinking", lastUserMessage: activity.text } : live;
  const preview = visibleLive?.preview?.revision === board.revision ? visibleLive.preview : null;
  const isEmpty = board.elements.length === 0;
  const showNext = !pending && (live?.reading || !running && client.sendPrompt && (live?.question || live?.paused || board.elements.at(-1)?.lesson));
  const history = historyRef.current;
  const selectedColors = selection.length > 0 ? [...new Set(board.elements.filter((element) => selection.includes(element.id)).map((element) => element.color))] : [];
  const activeColor = selectedColors.length === 1 ? selectedColors[0] : color;
  const autoSpeak = voiceConfig?.autoSpeak ?? true;
  const syncing = client.state.syncing;
  const syncError = client.state.lastError || client.state.error;
  const syncLabel = syncing ? t("board.sync.syncing") : syncError ? t("board.sync.error") : t("board.sync.synced");
  const errorText = client.state.lastError || client.state.error;
  const headerBadge = syncing ? t("board.sync.syncing") : syncError ? t("board.sync.error") : board.lastActor === "agent" ? t("board.agentUpdated") : t("board.synced");
  const headerBadgeKind = syncError ? "is-error" : !syncing && board.lastActor === "agent" ? "is-agent" : "";
  let savedAtLabel = "";
  if (memory) {
    try {
      savedAtLabel = new Date(memory.savedAt || memory.updatedAt || Date.now()).toLocaleString(void 0, {
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
    } catch {
      savedAtLabel = "";
    }
  }
  const fullscreenLabel = t(fullscreen ? "board.exitFullscreen" : "board.fullscreen");
  return (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-overlay" }, /* @__PURE__ */ (0, import_react10.createElement)(
      "section",
      {
        ref: dialogRef,
        className: "dsh-wb-dialog",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": t("board.aria"),
        tabIndex: -1
      },
      /* @__PURE__ */ (0, import_react10.createElement)("header", { className: "dsh-wb-header" }, /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-heading" }, /* @__PURE__ */ (0, import_react10.createElement)("span", { className: "dsh-wb-brand-mark" }, /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "board", size: 18, strokeWidth: 1.9 })), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-heading-copy" }, editingTitle ? /* @__PURE__ */ (0, import_react10.createElement)(
        "input",
        {
          ref: titleInputRef,
          className: "dsh-wb-title-input",
          value: titleDraft,
          maxLength: 80,
          "aria-label": t("board.title.placeholder"),
          onChange: (event) => setTitleDraft(event.target.value.slice(0, 80)),
          onBlur: () => {
            void commitTitle();
          },
          onKeyDown: (event) => {
            event.stopPropagation();
            if (event.key === "Enter") {
              event.preventDefault();
              titleInputRef.current?.blur();
            }
            if (event.key === "Escape") {
              event.preventDefault();
              setTitleDraft(board.title);
              setEditingTitle(false);
            }
          }
        }
      ) : /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          type: "button",
          className: "dsh-wb-title-btn",
          onClick: startTitleEdit,
          "aria-label": t("board.title.aria"),
          title: t("board.title.aria")
        },
        /* @__PURE__ */ (0, import_react10.createElement)("span", null, board.title || t("board.aria")),
        /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "pen", size: 13 })
      ), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-heading-meta" }, /* @__PURE__ */ (0, import_react10.createElement)("span", { className: `dsh-wb-live-badge ${headerBadgeKind}` }, headerBadgeKind === "is-agent" ? /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "sparkle", size: 12 }) : headerBadgeKind === "is-error" ? /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "close", size: 12 }) : /* @__PURE__ */ (0, import_react10.createElement)("span", { className: "dsh-wb-dot" }), headerBadge), /* @__PURE__ */ (0, import_react10.createElement)("span", { className: "dsh-wb-rev" }, t("board.sync.rev").replace("{rev}", String(board.revision)))))), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-header-actions" }, /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          type: "button",
          className: "dsh-wb-header-btn dsh-wb-export-trigger",
          disabled: isEmpty || syncing,
          title: t("export.title"),
          "aria-label": t("export.title"),
          "aria-haspopup": "dialog",
          onClick: () => setExportSnapshot({ board, selection, view: client.boardView })
        },
        /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "download", size: 16 }),
        /* @__PURE__ */ (0, import_react10.createElement)("span", null, t("export.open"))
      ), /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          type: "button",
          className: `dsh-wb-header-btn dsh-wb-memory-btn ${showMemory ? "is-active" : ""}`,
          onClick: showMemory ? closeMemory : openMemory,
          "aria-label": t("memory.open"),
          "aria-expanded": showMemory,
          "aria-controls": "dsh-wb-memory-panel",
          title: t("memory.open")
        },
        /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "memory", size: 15 }),
        /* @__PURE__ */ (0, import_react10.createElement)("span", null, t("memory.title"))
      ), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-history", role: "group", "aria-label": t("board.history") }, /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          type: "button",
          className: "dsh-wb-icon-btn",
          onClick: () => {
            void undo();
          },
          disabled: history.undo.length === 0,
          "aria-label": t("board.undo"),
          title: `${t("board.undo")} \xB7 \u2318Z`
        },
        /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "undo", size: 18 })
      ), /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          type: "button",
          className: "dsh-wb-icon-btn",
          onClick: () => {
            void redo();
          },
          disabled: history.redo.length === 0,
          "aria-label": t("board.redo"),
          title: `${t("board.redo")} \xB7 \u21E7\u2318Z`
        },
        /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "redo", size: 18 })
      )), /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          type: "button",
          className: "dsh-wb-header-btn dsh-wb-fullscreen-btn",
          onClick: toggleFullscreen,
          "aria-label": fullscreenLabel,
          "aria-keyshortcuts": "F",
          title: `${fullscreenLabel} \xB7 F`
        },
        /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: fullscreen ? "shrink" : "expand", size: 16 }),
        /* @__PURE__ */ (0, import_react10.createElement)("span", null, fullscreenLabel)
      ), /* @__PURE__ */ (0, import_react10.createElement)("button", { type: "button", className: "dsh-wb-icon-btn dsh-wb-close-btn", onClick: onClose, "aria-label": t("board.close"), title: t("board.close") }, /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "close", size: 19 })))),
      /* @__PURE__ */ (0, import_react10.createElement)(
        LiveTeacher,
        {
          t,
          live: visibleLive,
          progress,
          client,
          preview,
          onAdvance: showNext ? () => advance() : null,
          advancing,
          running,
          expanded: liveExpanded,
          onToggle: () => setLiveExpanded((value) => !value),
          onInterrupt: () => {
            void handleInterrupt();
          },
          interrupting,
          error: liveActionError
        }
      ),
      /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-body", onPointerDown: () => setLiveExpanded(false) }, fullscreenNotice && /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-fullscreen-notice", role: "status" }, t(fullscreenNotice)), /* @__PURE__ */ (0, import_react10.createElement)("aside", { className: "dsh-wb-toolbar", role: "toolbar", "aria-label": t("board.toolbar.aria"), "aria-orientation": "vertical" }, /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-tool-list" }, TOOLS.map((item) => /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          key: item.id,
          type: "button",
          className: `dsh-wb-tool ${tool === item.id ? "is-active" : ""}`,
          "aria-pressed": tool === item.id,
          "aria-label": `${t(item.labelKey)} (${item.key.toUpperCase()})`,
          title: `${t(item.labelKey)} \xB7 ${item.key.toUpperCase()}`,
          onClick: () => handleToolChange(item.id)
        },
        /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: item.icon, size: 18 })
      ))), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-toolbar-divider", "aria-hidden": "true" }), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-colors", role: "group", "aria-label": t("board.colors.aria") }, COLOR_KEYS.map((key) => /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          key,
          type: "button",
          className: `dsh-wb-color ${activeColor === key ? "is-active" : ""}`,
          style: { "--wb-swatch": PALETTE[key].hex },
          "aria-pressed": activeColor === key,
          "aria-label": t(PALETTE[key].labelKey),
          title: t(PALETTE[key].labelKey),
          onClick: () => {
            void handleColorChange(key);
          }
        },
        /* @__PURE__ */ (0, import_react10.createElement)("span", null)
      ))), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-toolbar-divider", "aria-hidden": "true" }), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-toolbar-actions" }, /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          type: "button",
          className: "dsh-wb-tool dsh-wb-tool-danger",
          onClick: () => {
            void deleteSelection();
          },
          disabled: selection.length === 0,
          "aria-label": t("board.delete"),
          title: t("board.delete")
        },
        /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "trash", size: 18 })
      ), /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          type: "button",
          className: `dsh-wb-clear-btn ${confirmClear ? "is-confirming" : ""}`,
          onClick: () => {
            void handleClear();
          },
          disabled: isEmpty,
          "aria-label": confirmClear ? t("board.confirmClear") : t("board.clear"),
          title: t("board.clear")
        },
        /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "eraser", size: 15 }),
        /* @__PURE__ */ (0, import_react10.createElement)("span", null, confirmClear ? t("board.confirmClear") : t("board.clear"))
      ))), /* @__PURE__ */ (0, import_react10.createElement)(
        WhiteboardCanvas,
        {
          ref: canvasRef,
          board,
          preview,
          onInk: (element, draft) => client.painted(element, draft),
          t,
          tool,
          color,
          selection,
          setSelection,
          editingId,
          setEditingId,
          onCommit: commit,
          onToolChange: handleToolChange,
          onZoomChange: setZoomScale,
          onViewChange: handleViewChange
        }
      ), isEmpty && !preview && /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-empty", "aria-hidden": "true" }, /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-empty-orb" }, /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "sparkle", size: 24 })), /* @__PURE__ */ (0, import_react10.createElement)("h2", null, progress ? t("activity." + progress) : running ? t("live.prompt") : t("board.empty.title")), /* @__PURE__ */ (0, import_react10.createElement)("p", null, progress || running ? visibleLive?.lastUserMessage || t("live.thinkingHint") : t("board.empty.hint")), !progress && !running && /* @__PURE__ */ (0, import_react10.createElement)("span", { className: "dsh-wb-empty-kbd" }, t("board.empty.kbd"))), errorText && /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-errorbar", role: "alert" }, /* @__PURE__ */ (0, import_react10.createElement)("span", null, errorText), /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          type: "button",
          onClick: () => {
            if (client.state.error) client.retry();
            else client.clearLastError();
          }
        },
        client.state.error ? t("board.retry") : t("board.dismiss")
      )), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: `dsh-wb-sync-chip is-${syncing ? "syncing" : syncError ? "error" : "synced"}`, title: errorText || "" }, /* @__PURE__ */ (0, import_react10.createElement)("span", { className: "dsh-wb-dot" }), /* @__PURE__ */ (0, import_react10.createElement)("span", null, syncLabel)), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-blank-nav", role: "group", "aria-label": t("canvas.nav") }, progress && /* @__PURE__ */ (0, import_react10.createElement)(BoardActivity, { key: activity.id, activity, phase: progress, t }), /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          type: "button",
          className: "dsh-wb-blank-btn",
          onClick: focusBlank,
          title: t("canvas.blankHint")
        },
        /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "plus", size: 14 }),
        /* @__PURE__ */ (0, import_react10.createElement)("span", null, t("canvas.blank"))
      )), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-zoomer", role: "group", "aria-label": t("board.fit") }, /* @__PURE__ */ (0, import_react10.createElement)("button", { type: "button", onClick: () => canvasRef.current?.zoomOut(), "aria-label": t("board.zoomOut"), title: t("board.zoomOut") }, /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "minus", size: 15 })), /* @__PURE__ */ (0, import_react10.createElement)("button", { type: "button", className: "dsh-wb-zoom-value", onClick: () => canvasRef.current?.fit(), "aria-label": t("board.fit"), title: t("board.fit") }, Math.round(zoomScale * 100), "%"), /* @__PURE__ */ (0, import_react10.createElement)("button", { type: "button", onClick: () => canvasRef.current?.zoomIn(), "aria-label": t("board.zoomIn"), title: t("board.zoomIn") }, /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "plus", size: 15 })), /* @__PURE__ */ (0, import_react10.createElement)("span", { className: "dsh-wb-zoomer-divider", "aria-hidden": "true" }), /* @__PURE__ */ (0, import_react10.createElement)("button", { type: "button", onClick: () => canvasRef.current?.fit(), "aria-label": t("board.fit"), title: t("board.fit") }, /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "fit", size: 15 }))), showMemory && /* @__PURE__ */ (0, import_react10.createElement)("aside", { id: "dsh-wb-memory-panel", className: "dsh-wb-memory-panel", "aria-label": t("memory.title") }, /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-settings-head" }, /* @__PURE__ */ (0, import_react10.createElement)("div", null, /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-settings-kicker" }, t("memory.title")), /* @__PURE__ */ (0, import_react10.createElement)("h2", null, t("memory.snapshotTitle"))), /* @__PURE__ */ (0, import_react10.createElement)("button", { type: "button", className: "dsh-wb-icon-btn", onClick: closeMemory, "aria-label": t("memory.close"), title: t("memory.close") }, /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: "close", size: 17 }))), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-memory-body" }, memory ? /* @__PURE__ */ (0, import_react10.createElement)(import_react10.Fragment, null, /* @__PURE__ */ (0, import_react10.createElement)("div", { className: `dsh-wb-memory-save ${memory.persisted ? "is-saved" : "is-fresh"}` }, /* @__PURE__ */ (0, import_react10.createElement)("span", { className: "dsh-wb-dot" }), /* @__PURE__ */ (0, import_react10.createElement)("span", null, memory.persisted ? t("memory.persisted") : t("memory.notPersisted"))), /* @__PURE__ */ (0, import_react10.createElement)("p", { className: "dsh-wb-memory-intro" }, t("memory.subtitle")), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-memory-meta" }, /* @__PURE__ */ (0, import_react10.createElement)("span", null, t("memory.meta").replace("{rev}", String(memory.revision)).replace("{count}", String(memory.elementCount)).replace("{time}", savedAtLabel)), /* @__PURE__ */ (0, import_react10.createElement)("span", null, t("memory.turn").replace("{turn}", String(memory.turn)))), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-memory-path" }, /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-memory-label" }, t("memory.path")), /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-memory-path-row" }, /* @__PURE__ */ (0, import_react10.createElement)("code", null, memory.storagePath), /* @__PURE__ */ (0, import_react10.createElement)(
        "button",
        {
          type: "button",
          onClick: () => {
            void copyMemoryPath();
          },
          "aria-label": memoryCopied ? t("memory.copied") : t("memory.copyPath"),
          title: memoryCopied ? t("memory.copied") : t("memory.copyPath")
        },
        /* @__PURE__ */ (0, import_react10.createElement)(Icon, { name: memoryCopied ? "check" : "copy", size: 13 }),
        /* @__PURE__ */ (0, import_react10.createElement)("span", null, memoryCopied ? t("memory.copied") : t("memory.copyPath"))
      ))), /* @__PURE__ */ (0, import_react10.createElement)("p", { className: "dsh-wb-memory-help" }, t("memory.snapshotHelp")), /* @__PURE__ */ (0, import_react10.createElement)("pre", { className: "dsh-wb-memory-snapshot" }, memory.snapshot || t("memory.emptySnapshot")), /* @__PURE__ */ (0, import_react10.createElement)("p", { className: "dsh-wb-fineprint" }, t("memory.sessionPersistenceNote"))) : memoryError ? /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-notice is-error" }, t("memory.error"), "\uFF1A", memoryError) : /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-memory-loading" }, t("memory.loading")))), showSettings && /* @__PURE__ */ (0, import_react10.createElement)(
        VoiceSettings,
        {
          t,
          client,
          config: voiceConfig || DEFAULT_VOICE_CONFIG,
          onConfig: setVoiceConfig,
          onClose: closeVoiceSettings
        }
      )),
      /* @__PURE__ */ (0, import_react10.createElement)("footer", { onFocus: () => setLiveExpanded(false), className: "dsh-wb-dock", "aria-label": t("composer.dock") }, visibleLive?.question && !visibleLive.paused && /* @__PURE__ */ (0, import_react10.createElement)("div", { className: "dsh-wb-question" }, /* @__PURE__ */ (0, import_react10.createElement)("strong", null, t("live.try")), /* @__PURE__ */ (0, import_react10.createElement)("span", { role: "status" }, live.question), client.sendPrompt && /* @__PURE__ */ (0, import_react10.createElement)("button", { type: "button", className: "dsh-wb-live-toggle", disabled: advancing, onClick: () => advance(true) }, t("live.hint"))), /* @__PURE__ */ (0, import_react10.createElement)(
        VoiceConsole,
        {
          t,
          client,
          sessionId: client.sessionId,
          config: voiceConfig,
          setConfig: setVoiceConfig,
          autoSpeak,
          running,
          submitTranscriptRef: transcriptSubmitRef,
          inputActions,
          useInput,
          onOpenSettings: () => {
            setShowMemory(false);
            setShowSettings(true);
            if (!voiceConfig) void refreshVoiceConfig();
          }
        }
      )),
      exportSnapshot && /* @__PURE__ */ (0, import_react10.createElement)(BoardExport, { ...exportSnapshot, t, fileActions, onClose: () => setExportSnapshot(null) })
    )),
    document.body
  );
}

// client/src/styles.css
var styles_default = `/* Shared whiteboard plugin styles. Host-owned colors come from --dsw-alias-* tokens. */
.dsh-wb-card-wrap,
.dsh-wb-card-wrap *,
.dsh-wb-overlay,
.dsh-wb-overlay * {
  box-sizing: border-box;
}

/* This is one inline control in Harness's 22px statistics row. */
.dsh-wb-card-wrap {
  display: inline-flex;
  flex: none;
  font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px);
  line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));
}

.dsh-wb-card {
  --wb-accent: var(--dsw-alias-state-business-primary, #4176e6);
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  margin: 0;
  padding: 1px 9px 1px 7px;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-weight: 550;
  white-space: nowrap;
  color: color-mix(in srgb, var(--wb-accent) 62%, var(--dsw-alias-label-primary, #111827));
  background: color-mix(in srgb, var(--wb-accent) 9%, transparent);
  cursor: pointer;
  transition: background-color 140ms ease;
}

.dsh-wb-card:hover,
.dsh-wb-card:focus-visible,
.dsh-wb-card.has-agent-update {
  background: color-mix(in srgb, var(--wb-accent) 16%, transparent);
}

.dsh-wb-card:active {
  background: color-mix(in srgb, var(--wb-accent) 23%, transparent);
}

.dsh-wb-card:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--wb-accent));
  outline-offset: 2px;
}

.dsh-wb-card-mark {
  display: inline-flex;
  position: relative;
}

.dsh-wb-card.has-agent-update .dsh-wb-card-mark::after {
  content: '';
  position: absolute;
  top: -1px;
  right: -1px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--wb-accent);
  box-shadow: 0 0 0 1.5px var(--dsw-alias-bg-layer-1, white);
}

.dsh-wb-card-count,
.dsh-wb-card-status {
  padding-inline-start: 6px;
  border-inline-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
  font-weight: 450;
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.dsh-wb-card[aria-busy="true"] { cursor: progress; }
.dsh-wb-card.has-error { --wb-accent: var(--dsw-alias-state-error-primary, #d53636); }

/* The host portals the tooltip outside the dock and only mounts the SVG on demand. */
.dsh-wb-card-hint {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 3px 1px;
  text-align: start;
  overflow-wrap: anywhere;
  white-space: normal;
}

.dsh-wb-card-hint strong { font-weight: 600; }
.dsh-wb-card-hint > span { opacity: .84; }

.dsh-wb-preview {
  width: min(224px, 100vw - 56px);
  height: 120px;
  margin-bottom: 4px;
  border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2, #fff);
}

@media (pointer: coarse) {
  .dsh-wb-card { min-height: 36px; padding-inline: 10px; }
}

@media (max-width: 520px) {
  .dsh-wb-card-count { display: none; }
}

.dsh-wb-overlay {
  position: fixed;
  inset: 0;
  z-index: 2200;
  -webkit-app-region: no-drag;
  color: var(--dsw-alias-label-primary, #111827);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.4;
  animation: dsh-wb-fade-in 0.16s ease-out;
}

.dsh-wb-dialog {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--dsw-alias-bg-base, #f8fafc);
  outline: none;
}

.dsh-wb-header {
  flex: 0 0 58px;
  height: 58px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 0 14px 0 18px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  background: var(--dsw-alias-bg-layer-1, #ffffff);
}

/* Harness draws the desktop window buttons over its content. Keep the
   remaining header draggable without intercepting buttons or text input. */
html[data-platform="darwin"]:not([data-fullscreen]) .dsh-wb-dialog:not(:fullscreen) .dsh-wb-header {
  padding-left: 92px;
  -webkit-app-region: drag;
}
html[data-windows-titlebar]:not([data-fullscreen]) .dsh-wb-dialog:not(:fullscreen) .dsh-wb-header {
  padding-right: max(158px, calc(100vw - env(titlebar-area-width, 100vw) + 12px));
  -webkit-app-region: drag;
}
.dsh-wb-header :is(button, input, .dsh-wb-header-actions) {
  -webkit-app-region: no-drag;
}
.dsh-wb-dialog:fullscreen .dsh-wb-header {
  flex-basis: 46px;
  height: 46px;
}
.dsh-wb-dialog:fullscreen .dsh-wb-heading-meta {
  display: none;
}
/* On wide screens the live narration fits between the title and actions. */
@media (min-width: 1200px) {
  .dsh-wb-dialog:fullscreen {
    display: grid;
    grid-template-columns: minmax(150px, 17%) minmax(0, 1fr) auto;
    grid-template-rows: auto minmax(0, 1fr) auto;
    background: var(--dsw-alias-bg-layer-1, #ffffff);
  }
  .dsh-wb-dialog:fullscreen .dsh-wb-header { display: contents; }
  .dsh-wb-dialog:fullscreen .dsh-wb-heading {
    align-self: center;
    padding: 0 12px 0 16px;
  }
  .dsh-wb-dialog:fullscreen :is(.dsh-wb-title-btn, .dsh-wb-title-input) {
    max-width: 100%;
  }
  .dsh-wb-dialog:fullscreen .dsh-wb-live {
    grid-area: 1 / 2;
    align-self: center;
    min-width: 0;
    background: none;
    border-bottom: 0;
  }
  .dsh-wb-dialog:fullscreen .dsh-wb-live-bar {
    min-height: 52px;
    padding: 6px 12px;
  }
  .dsh-wb-dialog:fullscreen .dsh-wb-live-say {
    -webkit-line-clamp: 1;
  }
  .dsh-wb-dialog:fullscreen .dsh-wb-header-actions {
    align-self: center;
    padding: 0 14px 0 12px;
    border-left: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  }
  .dsh-wb-dialog:fullscreen :is(.dsh-wb-body, .dsh-wb-dock) { grid-column: 1 / -1; }
  .dsh-wb-dialog:fullscreen .dsh-wb-body {
    border-top: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  }
}
.dsh-wb-fullscreen-notice {
  position: absolute;
  z-index: 35;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  max-width: calc(100% - 28px);
  padding: 9px 14px;
  border-radius: 10px;
  color: var(--dsw-alias-label-primary, #111827);
  background: var(--dsw-alias-bg-layer-1, #fff);
  box-shadow: 0 3px 16px #0f172a24;
  pointer-events: none;
}

.dsh-wb-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.dsh-wb-brand-mark {
  flex: 0 0 32px;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 18%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 11%, transparent);
  color: var(--dsw-alias-brand-primary, #3b82f6);
}

.dsh-wb-heading-copy {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.dsh-wb-title-btn {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 46vw;
  height: 23px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-primary, #111827);
  font: inherit;
  font-size: 14px;
  font-weight: 650;
  line-height: 23px;
  cursor: text;
}

.dsh-wb-title-btn > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-wb-title-btn .dsh-wb-icon {
  flex: 0 0 auto;
  opacity: 0.34;
  transition: opacity 0.14s ease;
}

.dsh-wb-title-btn:hover .dsh-wb-icon {
  opacity: 0.85;
}

.dsh-wb-title-btn:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, #3b82f6);
  outline-offset: 2px;
}

.dsh-wb-title-input {
  width: 260px;
  max-width: 42vw;
  height: 25px;
  margin: 0;
  padding: 0 6px;
  border: 1px solid var(--dsw-alias-brand-primary, #3b82f6);
  border-radius: 6px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  color: var(--dsw-alias-label-primary, #111827);
  font: inherit;
  font-size: 14px;
  font-weight: 650;
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 14%, transparent);
}

.dsh-wb-heading-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: 10.5px;
  line-height: 1.3;
  color: var(--dsw-alias-label-secondary, #64748b);
}

.dsh-wb-live-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 550;
  white-space: nowrap;
}

.dsh-wb-live-badge.is-agent {
  color: var(--dsw-alias-brand-primary, #3b82f6);
}

.dsh-wb-live-badge.is-error {
  color: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-wb-rev {
  opacity: 0.78;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.dsh-wb-header-actions {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.dsh-wb-header-btn {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  margin: 0;
  padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  color: var(--dsw-alias-label-secondary, #64748b);
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}

.dsh-wb-header-btn:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2, #f1f5f9);
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-wb-header-btn.is-active {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 24%, var(--dsw-alias-border-l1, #e5e7eb));
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 8%, transparent);
  color: var(--dsw-alias-brand-primary, #3b82f6);
}

.dsh-wb-header-btn:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, #3b82f6);
  outline-offset: 1px;
}

.dsh-wb-history {
  display: flex;
  align-items: center;
  gap: 1px;
  padding: 2px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2, #f8fafc);
}

.dsh-wb-icon-btn {
  flex: 0 0 auto;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #64748b);
  font: inherit;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease;
}

.dsh-wb-icon-btn:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2, #f1f5f9);
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-wb-icon-btn:active:not(:disabled) {
  transform: scale(0.96);
}

.dsh-wb-icon-btn:disabled {
  opacity: 0.32;
  cursor: default;
}

.dsh-wb-icon-btn:focus-visible,
.dsh-wb-tool:focus-visible,
.dsh-wb-color:focus-visible,
.dsh-wb-clear-btn:focus-visible,
.dsh-wb-zoomer button:focus-visible,
.dsh-wb-voice-toggle:focus-visible,
.dsh-wb-mic:focus-visible,
.dsh-wb-primary-btn:focus-visible,
.dsh-wb-link-btn:focus-visible,
.dsh-wb-disclosure:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, #3b82f6);
  outline-offset: 1px;
}

.dsh-wb-close-btn {
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  background: var(--dsw-alias-bg-layer-1, #ffffff);
}

.dsh-wb-live {
  position: relative;
  z-index: 30;
  flex: 0 0 auto;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 96%, var(--dsw-alias-brand-primary, #3b82f6) 4%), var(--dsw-alias-bg-layer-1, #ffffff));
}

.dsh-wb-live.is-paused {
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 93%, var(--dsw-alias-state-warn-primary, #d97706) 7%), var(--dsw-alias-bg-layer-1, #ffffff));
}

.dsh-wb-live-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 52px;
  padding: 7px 14px 6px 18px;
}

.dsh-wb-live-orb {
  flex: 0 0 32px;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  color: #ffffff;
  background: var(--dsw-alias-brand-primary, #3b82f6);
  box-shadow: 0 5px 14px color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 26%, transparent);
  transition: background 0.18s ease, box-shadow 0.18s ease;
}

.dsh-wb-live.is-drawing .dsh-wb-live-orb {
  background: #d97706;
  box-shadow: 0 5px 14px rgba(217, 119, 6, 0.25);
}

.dsh-wb-live.is-explaining .dsh-wb-live-orb {
  background: #047857;
  box-shadow: 0 5px 14px rgba(4, 120, 87, 0.22);
}

.dsh-wb-live.is-done .dsh-wb-live-orb {
  background: #059669;
  box-shadow: none;
}

.dsh-wb-live.is-paused .dsh-wb-live-orb {
  background: #d97706;
  box-shadow: none;
}

.dsh-wb-live.is-idle .dsh-wb-live-orb {
  background: color-mix(in srgb, var(--dsw-alias-label-secondary, #64748b) 74%, #ffffff);
  box-shadow: none;
}

.dsh-wb-live-copy {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dsh-wb-live-meta {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  min-height: 19px;
}

.dsh-wb-live-status {
  flex: 0 0 auto;
  font-size: 12px;
  font-weight: 700;
  color: var(--dsw-alias-label-primary, #111827);
  white-space: nowrap;
}

.dsh-wb-live.is-thinking .dsh-wb-live-status,
.dsh-wb-live.is-explaining .dsh-wb-live-status {
  color: var(--dsw-alias-brand-primary, #3b82f6);
}

.dsh-wb-live.is-drawing .dsh-wb-live-status {
  color: #b45309;
}

.dsh-wb-live.is-done .dsh-wb-live-status {
  color: #047857;
}

.dsh-wb-live.is-paused .dsh-wb-live-status {
  color: #b45309;
}

.dsh-wb-live-pulse {
  flex: 0 0 auto;
  width: 6px;
  height: 6px;
  margin-left: -2px;
  border-radius: 50%;
  background: currentColor;
  color: var(--dsw-alias-brand-primary, #3b82f6);
  animation: dsh-wb-live-pulse 1.35s ease-in-out infinite;
}

.dsh-wb-live.is-drawing .dsh-wb-live-pulse,
.dsh-wb-live.is-paused .dsh-wb-live-pulse {
  color: #d97706;
}

.dsh-wb-live-count {
  flex: 0 0 auto;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2, #f1f5f9);
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.55;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.dsh-wb-live-step {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 11.5px;
  font-weight: 600;
}

.dsh-wb-live-say {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 12px;
  line-height: 1.45;
}

.dsh-wb-live-actions {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 6px;
}

.dsh-wb-live-stop,
.dsh-wb-live-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 29px;
  margin: 0;
  padding: 0 9px;
  border-radius: 9px;
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
}

.dsh-wb-live-stop {
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 34%, var(--dsw-alias-border-l1, #e5e7eb));
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 10%, var(--dsw-alias-bg-layer-1, #ffffff));
  color: #b45309;
}

.dsh-wb-live-stop:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 18%, var(--dsw-alias-bg-layer-1, #ffffff));
}

.dsh-wb-live-stop:disabled {
  opacity: 0.55;
  cursor: default;
}

.dsh-wb-live-toggle {
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  color: var(--dsw-alias-label-secondary, #64748b);
}

.dsh-wb-live-toggle:hover {
  color: var(--dsw-alias-label-primary, #111827);
  background: var(--dsw-alias-bg-layer-2, #f8fafc);
}

.dsh-wb-live-toggle svg {
  transition: transform 0.16s ease;
}

.dsh-wb-live-toggle[aria-expanded="true"] svg {
  transform: rotate(90deg);
}

.dsh-wb-live-stop:focus-visible,
.dsh-wb-live-toggle:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, #3b82f6);
  outline-offset: 1px;
}

.dsh-wb-live-toggle.is-next {
  border-color: transparent;
  color: #fff;
  background: var(--dsw-alias-brand-primary, #2563eb);
}

.dsh-wb-live-toggle.is-next:hover {
  filter: brightness(0.93);
}

.dsh-wb-effort select {
  border: 0;
  background: var(--dsw-alias-bg-layer-1, #fff);
  color: var(--dsw-alias-label-secondary, #475569);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.dsh-wb-effort [role="alert"] {
  display: block;
  max-width: 160px;
  font-size: 11px;
  color: #b45309;
}

.dsh-wb-live-panel {
  max-height: 252px;
  overflow: auto;
  padding: 10px 16px 11px 18px;
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1, #e5e7eb) 72%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 86%, var(--dsw-alias-bg-layer-2, #f8fafc));
  animation: dsh-wb-live-panel-in 0.16s ease-out;
}

.dsh-wb-live-alert {
  margin-bottom: 8px;
  padding: 7px 9px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 10%, transparent);
  color: var(--dsw-alias-state-error-primary, #dc2626);
  font-size: 11.5px;
  line-height: 1.45;
}

.dsh-wb-live-user {
  display: flex;
  align-items: baseline;
  gap: 7px;
  margin-bottom: 8px;
  padding: 6px 9px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 8%, transparent);
}

.dsh-wb-live-user-label {
  flex: 0 0 auto;
  color: #b45309;
  font-size: 11px;
  font-weight: 700;
}

.dsh-wb-live-user p {
  min-width: 0;
  margin: 0;
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 11.5px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.dsh-wb-live-grid {
  display: grid;
  grid-template-columns: minmax(170px, 220px) minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

.dsh-wb-live-label {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 5px;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.dsh-wb-live-steps {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.dsh-wb-live-steps li {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11.5px;
  line-height: 1.38;
}

.dsh-wb-live-step-marker {
  flex: 0 0 15px;
  width: 15px;
  height: 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 1px;
  border: 1.5px solid color-mix(in srgb, var(--dsw-alias-border-l2, #cbd5e1) 86%, transparent);
  border-radius: 50%;
  color: #ffffff;
}

.dsh-wb-live-steps li.is-done {
  color: var(--dsw-alias-label-secondary, #64748b);
}

.dsh-wb-live-steps li.is-done .dsh-wb-live-step-marker {
  border-color: #059669;
  background: #059669;
}

.dsh-wb-live-steps li.is-active {
  color: var(--dsw-alias-label-primary, #111827);
  font-weight: 600;
}

.dsh-wb-live-steps li.is-active .dsh-wb-live-step-marker {
  border-color: var(--dsw-alias-brand-primary, #3b82f6);
}

.dsh-wb-live-steps li.is-active .dsh-wb-live-step-marker::after {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-brand-primary, #3b82f6);
}

.dsh-wb-live-steps li.is-paused {
  color: var(--dsw-alias-label-primary, #111827);
  font-weight: 600;
}

.dsh-wb-live-steps li.is-paused .dsh-wb-live-step-marker {
  border-color: #d97706;
}

.dsh-wb-live-steps li.is-paused .dsh-wb-live-step-marker::after {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #d97706;
}

.dsh-wb-live-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
}

.dsh-wb-live-thought-block {
  min-width: 0;
}

.dsh-wb-live-live-tag {
  padding: 0 5px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 32%, transparent);
  border-radius: 999px;
  color: var(--dsw-alias-brand-primary, #3b82f6);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.dsh-wb-live-stream {
  max-height: 148px;
  overflow: auto;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1, #e5e7eb) 66%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 76%, transparent);
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 12px;
  line-height: 1.58;
  scrollbar-width: thin;
}

.dsh-wb-live-thought,
.dsh-wb-live-reply {
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.dsh-wb-live-empty {
  margin: 0;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11.5px;
  line-height: 1.5;
}

.dsh-wb-live-reply-block {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed color-mix(in srgb, var(--dsw-alias-border-l1, #e5e7eb) 84%, transparent);
}

.dsh-wb-live-reply-label {
  margin-bottom: 3px;
  color: #047857;
  font-size: 10.5px;
  font-weight: 700;
}

.dsh-wb-live-note {
  margin: 8px 0 0;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 10.5px;
  line-height: 1.45;
  opacity: 0.86;
}

.dsh-wb-body {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base, #f8fafc);
}

.dsh-wb-canvas-wrap {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background:
    radial-gradient(circle at 50% 28%, color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 7%, transparent), transparent 56%),
    var(--dsw-alias-bg-base, #f8fafc);
}

.dsh-wb-canvas {
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  outline: none;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}

.dsh-wb-canvas[data-tool="select"] { cursor: default; }
.dsh-wb-canvas[data-tool="hand"] { cursor: grab; }
.dsh-wb-canvas[data-tool="text"] { cursor: text; }
.dsh-wb-canvas[data-tool="sticky"] { cursor: copy; }
.dsh-wb-canvas[data-tool="rect"],
.dsh-wb-canvas[data-tool="ellipse"],
.dsh-wb-canvas[data-tool="diamond"],
.dsh-wb-canvas[data-tool="arrow"],
.dsh-wb-canvas[data-tool="line"],
.dsh-wb-canvas[data-tool="pen"] { cursor: crosshair; }
.dsh-wb-canvas[data-tool="eraser"] { cursor: cell; }
.dsh-wb-canvas.is-space { cursor: grab; }
.dsh-wb-canvas.is-grabbing { cursor: grabbing; }
.dsh-wb-canvas:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 55%, transparent);
  outline-offset: -2px;
}

.dsh-wb-text-editor {
  position: absolute;
  z-index: 15;
  margin: 0;
  padding: 6px 8px;
  border: 1.5px solid var(--dsw-alias-brand-primary, #3b82f6);
  border-radius: 8px;
  background: var(--dsw-alias-bg-overlay, #ffffff);
  color: var(--dsw-alias-label-primary, #111827);
  font-family: inherit;
  font-weight: 500;
  resize: none;
  overflow: hidden;
  outline: none;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.16), 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 14%, transparent);
}

.dsh-wb-toolbar {
  position: absolute;
  z-index: 20;
  left: 16px;
  top: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  max-height: calc(100% - 32px);
  overflow-y: auto;
  scrollbar-width: thin;
  margin: 0;
  padding: 8px 7px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.10), 0 1px 2px rgba(15, 23, 42, 0.05);
}

.dsh-wb-tool-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dsh-wb-tool {
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #64748b);
  font: inherit;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease, transform 0.14s ease;
}

.dsh-wb-tool:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2, #f1f5f9);
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-wb-tool.is-active {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 13%, transparent);
  color: var(--dsw-alias-brand-primary, #3b82f6);
}

.dsh-wb-tool:active:not(:disabled) {
  transform: scale(0.95);
}

.dsh-wb-tool:disabled {
  opacity: 0.34;
  cursor: default;
}

.dsh-wb-tool-danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 10%, transparent);
  color: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-wb-toolbar-divider {
  flex: 0 0 auto;
  width: 22px;
  height: 1px;
  background: var(--dsw-alias-border-l1, #e5e7eb);
}

.dsh-wb-colors {
  display: grid;
  grid-template-columns: repeat(2, 24px);
  gap: 2px;
  padding: 0;
}

.dsh-wb-color {
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  cursor: pointer;
}

.dsh-wb-color > span {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--wb-swatch, #3b82f6);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--dsw-alias-border-l2, #cbd5e1) 80%, transparent);
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}

.dsh-wb-color:hover {
  background: var(--dsw-alias-bg-layer-2, #f1f5f9);
}

.dsh-wb-color:hover > span {
  transform: scale(1.10);
}

.dsh-wb-color.is-active {
  background: color-mix(in srgb, var(--wb-swatch, #3b82f6) 10%, transparent);
}

.dsh-wb-color.is-active > span {
  box-shadow: 0 0 0 2px var(--dsw-alias-bg-layer-1, #ffffff), 0 0 0 3.5px var(--wb-swatch, #3b82f6);
  transform: scale(1.04);
}

.dsh-wb-toolbar-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.dsh-wb-clear-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  width: 34px;
  min-height: 40px;
  margin: 0;
  padding: 4px 2px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #64748b);
  font: inherit;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease, width 0.14s ease;
}

.dsh-wb-clear-btn > span {
  font-size: 10px;
  line-height: 1.1;
  font-weight: 550;
  white-space: nowrap;
}

.dsh-wb-clear-btn:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2, #f1f5f9);
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-wb-clear-btn:disabled {
  opacity: 0.34;
  cursor: default;
}

.dsh-wb-clear-btn.is-confirming {
  flex-direction: row;
  width: auto;
  min-width: 34px;
  padding: 0 9px;
  gap: 5px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 11%, transparent);
  color: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-wb-clear-btn.is-confirming > span {
  font-size: 11px;
}

.dsh-wb-empty {
  position: absolute;
  z-index: 5;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 96px 24px 104px;
  text-align: center;
  pointer-events: none;
}

.dsh-wb-empty-orb {
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 13px;
  border-radius: 16px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 20%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 10%, var(--dsw-alias-bg-layer-1, #ffffff));
  color: var(--dsw-alias-brand-primary, #3b82f6);
  box-shadow: 0 10px 24px color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 13%, transparent);
}

.dsh-wb-empty h2 {
  margin: 0 0 6px;
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 19px;
  font-weight: 650;
  letter-spacing: -0.01em;
  line-height: 1.35;
}

.dsh-wb-empty p {
  max-width: 430px;
  overflow-wrap: anywhere;
  max-height: 9em;
  overflow: hidden;
  margin: 0 0 10px;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 13px;
  line-height: 1.65;
}

.dsh-wb-empty-kbd {
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11px;
  line-height: 1.5;
  opacity: 0.78;
}

.dsh-wb-sync-chip {
  position: absolute;
  z-index: 20;
  left: 92px;
  bottom: 16px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 88%, transparent);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11px;
  line-height: 1;
  white-space: nowrap;
  pointer-events: none;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
}

.dsh-wb-sync-sep {
  opacity: 0.45;
}

.dsh-wb-dot {
  flex: 0 0 6px;
  width: 6px;
  height: 6px;
  display: inline-block;
  border-radius: 50%;
  background: var(--dsw-alias-state-success-primary, #22c55e);
}

.dsh-wb-sync-chip.is-syncing .dsh-wb-dot {
  background: var(--dsw-alias-brand-primary, #3b82f6);
  animation: dsh-wb-pulse 1.1s ease-in-out infinite;
}

.dsh-wb-sync-chip.is-error .dsh-wb-dot {
  background: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-wb-blank-nav {
  position: absolute;
  z-index: 20;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 10px;
  width: max-content;
  max-width: calc(100% - 408px);
  pointer-events: none;
}

/* Share the existing navigation strip. Neither the canvas viewport nor the
   composer should move when the next question starts or finishes. */
.dsh-wb-activity {
  --activity-accent: var(--dsw-alias-state-business-primary, #3266ce);
  display: flex;
  align-items: center;
  min-width: 0;
  max-width: 510px;
  height: 38px;
  padding: 0 14px;
  gap: 9px;
  border-radius: 20px;
  border: 1px solid color-mix(in srgb, var(--activity-accent) 24%, transparent);
  background: color-mix(in srgb, var(--activity-accent) 5%, var(--dsw-alias-bg-layer-1, #fff));
  color: var(--activity-accent);
  box-shadow: 0 3px 14px rgba(42, 81, 146, .11);
  font-size: 13px;
  line-height: 1.4;
  white-space: nowrap;
  pointer-events: none;
}
.dsh-wb-activity[data-phase="reconnecting"],
.dsh-wb-activity[data-phase="slowSend"],
.dsh-wb-activity[data-phase="slowWait"] {
  --activity-accent: var(--dsw-alias-state-warn-primary, #a56414);
}
.dsh-wb-activity strong { font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
.dsh-wb-activity-dots {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.dsh-wb-activity-dots i {
  width: 5px;
  height: 5px;
  background: currentColor;
  border-radius: 50%;
  animation: dsh-wb-thinking-dot 1.15s ease-in-out infinite;
}
.dsh-wb-activity-dots i:nth-child(2) { animation-delay: .14s; }
.dsh-wb-activity-dots i:nth-child(3) { animation-delay: .28s; }
@keyframes dsh-wb-thinking-dot {
  0%, 58%, 100% { opacity: .38; transform: translateY(1px); }
  28% { opacity: 1; transform: translateY(-3px); }
}
.dsh-wb-activity-time {
  font-variant-numeric: tabular-nums;
  font-size: 12px;
  font-weight: 500;
}
.dsh-wb-activity-text {
  padding-inline-start: 10px;
  border-inline-start: 1px solid color-mix(in srgb, var(--activity-accent) 25%, transparent);
  color: var(--dsw-alias-label-primary, #253451);
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-wb-blank-btn {
  pointer-events: auto;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  margin: 0;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 90%, transparent);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  color: var(--dsw-alias-label-secondary, #64748b);
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.08);
  transition: color 0.14s ease, background 0.14s ease;
}

.dsh-wb-blank-btn:hover {
  color: var(--dsw-alias-label-primary, #111827);
  background: var(--dsw-alias-bg-layer-2, #f1f5f9);
}

.dsh-wb-dock {
  flex: 0 0 auto;
  padding: 10px 14px 10px;
  border-top: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  background: var(--dsw-alias-bg-layer-1, #ffffff);
}

.dsh-wb-question {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 4px 10px;
  color: var(--dsw-alias-label-primary, #15233c);
  line-height: 1.5;
  font-size: 16px;
  font-weight: 550;
}

.dsh-wb-question strong {
  color: var(--dsw-alias-brand-primary, #2563eb);
  font-size: 13px;
  white-space: nowrap;
}

.dsh-wb-question span {
  flex: 1;
  max-height: 6em;
  overflow: auto;
  overflow-wrap: anywhere;
}

.dsh-wb-question button {
  color: var(--dsw-alias-brand-primary, #2563eb);
}

.dsh-wb-interaction {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.dsh-wb-interaction-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
}

.dsh-wb-interaction-row .dsh-wb-mic {
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  margin: 0;
}

.dsh-wb-interaction-row .dsh-wb-composer {
  flex: 1 1 auto;
  min-width: 0;
}

.dsh-wb-dock-actions {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 2px;
  height: 40px;
}

.dsh-wb-autoread-btn {
  color: var(--dsw-alias-label-secondary, #64748b);
}

.dsh-wb-autoread-btn.is-on {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 9%, transparent);
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-wb-voice-live {
  display: flex;
  align-items: baseline;
  gap: 7px;
  min-width: 0;
  padding: 0 4px 0 48px;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11px;
  line-height: 1.4;
}

.dsh-wb-voice-live.is-error,
.dsh-wb-voice-live.is-listening {
  color: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-wb-voice-live-text {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 550;
}

.dsh-wb-voice-live-detail {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.82;
}

.dsh-wb-composer {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
}

.dsh-wb-composer-field {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dsh-wb-composer-input {
  display: block;
  width: 100%;
  box-sizing: border-box;
  min-height: 40px;
  max-height: 132px;
  margin: 0;
  padding: 9px 11px;
  overflow-y: auto;
  resize: none;
  border: 1px solid var(--dsw-alias-border-l2, #cbd5e1);
  border-radius: 11px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  color: var(--dsw-alias-label-primary, #111827);
  font: inherit;
  font-size: 13px;
  line-height: 1.5;
  outline: none;
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}

.dsh-wb-composer-input::placeholder {
  color: var(--dsw-alias-label-tertiary, #94a3b8);
}

.dsh-wb-composer-input:focus {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 48%, var(--dsw-alias-border-l2, #cbd5e1));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 12%, transparent);
}

.dsh-wb-composer-status {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding: 0 2px;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11px;
  line-height: 1.35;
}

.dsh-wb-composer-status > span:first-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-wb-composer-status.is-notice > span:first-child {
  color: var(--dsw-alias-brand-primary, #3b82f6);
  font-weight: 550;
}

.dsh-wb-composer-count {
  flex: 0 0 auto;
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
}

.dsh-wb-composer-send {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  margin: 0;
  padding: 0 14px;
  border: 0;
  border-radius: 11px;
  background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary, #3b82f6));
  color: var(--dsw-alias-label-primary-foreground, #ffffff);
  font: inherit;
  font-size: 12.5px;
  font-weight: 650;
  cursor: pointer;
  box-shadow: 0 6px 16px color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 25%, transparent);
  transition: filter 0.14s ease, transform 0.14s ease;
}

.dsh-wb-composer-send:hover:not(:disabled) {
  filter: brightness(1.06);
}

.dsh-wb-composer-send:active:not(:disabled) {
  transform: translateY(1px);
}

.dsh-wb-composer-send:disabled {
  opacity: 0.42;
  cursor: default;
  box-shadow: none;
}

.dsh-wb-composer-send.is-interject {
  background: #d97706;
  box-shadow: 0 6px 16px rgba(217, 119, 6, 0.24);
}

@keyframes dsh-wb-live-pulse {
  0%, 100% { opacity: 0.45; transform: scale(0.86); }
  50% { opacity: 1; transform: scale(1); }
}

@keyframes dsh-wb-live-panel-in {
  from { opacity: 0; transform: translateY(-3px); }
  to { opacity: 1; transform: translateY(0); }
}

.dsh-wb-zoomer {
  position: absolute;
  z-index: 20;
  right: 18px;
  bottom: 16px;
  display: flex;
  align-items: center;
  gap: 1px;
  padding: 3px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 11px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 88%, transparent);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
}

.dsh-wb-zoomer button {
  min-width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0 4px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #64748b);
  font: inherit;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

.dsh-wb-zoomer button:hover {
  background: var(--dsw-alias-bg-layer-2, #f1f5f9);
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-wb-zoomer .dsh-wb-zoom-value {
  min-width: 42px;
  color: var(--dsw-alias-label-primary, #111827);
  font-weight: 600;
}

.dsh-wb-zoomer-divider {
  width: 1px;
  height: 16px;
  margin: 0 2px;
  background: var(--dsw-alias-border-l1, #e5e7eb);
}

.dsh-wb-voice {
  position: absolute;
  z-index: 30;
  left: 50%;
  bottom: 16px;
  width: clamp(300px, calc(100% - 390px), 580px);
  min-height: 68px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  transform: translateX(-50%);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2, #cbd5e1) 68%, transparent);
  border-radius: 18px;
  background: color-mix(in srgb, var(--dsw-alias-bg-overlay, #ffffff) 94%, transparent);
  -webkit-backdrop-filter: blur(18px) saturate(1.15);
  backdrop-filter: blur(18px) saturate(1.15);
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.16), 0 2px 6px rgba(15, 23, 42, 0.06);
}

.dsh-wb-mic {
  position: relative;
  flex: 0 0 46px;
  width: 46px;
  height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.34);
  transition: transform 0.16s ease, box-shadow 0.16s ease, filter 0.16s ease;
}

.dsh-wb-mic:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 9px 22px rgba(59, 130, 246, 0.42);
}

.dsh-wb-mic:active:not(:disabled) {
  transform: scale(0.96);
}

.dsh-wb-mic:disabled {
  opacity: 0.62;
  cursor: wait;
}

.dsh-wb-mic.is-listening {
  background: linear-gradient(135deg, #ef4444, #f97316);
  box-shadow: 0 6px 20px rgba(239, 68, 68, 0.34);
}

.dsh-wb-mic-ring {
  position: absolute;
  inset: -5px;
  border: 2px solid rgba(239, 68, 68, 0.40);
  border-radius: 50%;
  pointer-events: none;
  animation: dsh-wb-ripple 1.6s ease-out infinite;
}

.dsh-wb-voice-copy {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dsh-wb-voice-headline {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
}

.dsh-wb-voice-headline > span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-wb-voice.is-error .dsh-wb-voice-headline {
  color: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-wb-voice.is-listening .dsh-wb-voice-headline {
  color: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-wb-voice.is-speaking .dsh-wb-voice-headline {
  color: var(--dsw-alias-brand-primary, #3b82f6);
}

.dsh-wb-voice-subline {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11.5px;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-wb-voice-transcript {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  margin-top: 1px;
}

.dsh-wb-voice-transcript > div {
  display: flex;
  align-items: baseline;
  gap: 5px;
  min-width: 0;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11px;
  line-height: 1.4;
}

.dsh-wb-voice-transcript > div > span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-wb-voice-speaker {
  flex: 0 0 auto;
  font-size: 9.5px;
  font-weight: 650;
  letter-spacing: 0.02em;
  opacity: 0.78;
}

.dsh-wb-voice-speaker.is-agent {
  color: var(--dsw-alias-brand-primary, #3b82f6);
  opacity: 1;
}

.dsh-wb-voice-actions {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 3px;
}

.dsh-wb-voice-toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  margin: 0;
  padding: 0 8px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #64748b);
  font: inherit;
  font-size: 11px;
  font-weight: 550;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}

.dsh-wb-voice-toggle:hover {
  background: var(--dsw-alias-bg-layer-2, #f1f5f9);
}

.dsh-wb-voice-toggle.is-on {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 24%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 8%, transparent);
  color: var(--dsw-alias-brand-primary, #3b82f6);
}

.dsh-wb-voice-settings-btn {
  background: var(--dsw-alias-bg-layer-2, #f1f5f9);
}

.dsh-wb-bars {
  flex: 0 0 auto;
  height: 14px;
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.dsh-wb-bars i {
  display: block;
  width: 2.5px;
  height: 5px;
  border-radius: 2px;
  background: currentColor;
  animation: dsh-wb-bars 0.9s ease-in-out infinite;
}

.dsh-wb-bars i:nth-child(2) { animation-delay: 0.12s; }
.dsh-wb-bars i:nth-child(3) { animation-delay: 0.24s; }
.dsh-wb-bars i:nth-child(4) { animation-delay: 0.36s; }
.dsh-wb-bars i:nth-child(5) { animation-delay: 0.48s; }

.dsh-wb-errorbar {
  position: absolute;
  z-index: 40;
  top: 14px;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: calc(100% - 140px);
  padding: 6px 7px 6px 12px;
  transform: translateX(-50%);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 30%, transparent);
  border-radius: 11px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 10%, var(--dsw-alias-bg-layer-1, #ffffff));
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 12px;
  line-height: 1.4;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
}

.dsh-wb-errorbar > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-wb-errorbar > button {
  flex: 0 0 auto;
  height: 25px;
  margin: 0;
  padding: 0 9px;
  border: 0;
  border-radius: 7px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 14%, transparent);
  color: var(--dsw-alias-state-error-primary, #ef4444);
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}

.dsh-wb-settings {
  position: absolute;
  z-index: 50;
  top: 12px;
  right: 12px;
  bottom: 12px;
  width: min(364px, calc(100% - 24px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  box-shadow: 0 22px 64px rgba(15, 23, 42, 0.24), 0 2px 8px rgba(15, 23, 42, 0.08);
  color: var(--dsw-alias-label-primary, #111827);
  animation: dsh-wb-slide-in 0.18s ease-out;
}

.dsh-wb-memory-panel {
  position: absolute;
  z-index: 50;
  top: 12px;
  right: 12px;
  bottom: 12px;
  width: min(440px, calc(100% - 24px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  box-shadow: 0 22px 64px rgba(15, 23, 42, 0.24), 0 2px 8px rgba(15, 23, 42, 0.08);
  color: var(--dsw-alias-label-primary, #111827);
  animation: dsh-wb-slide-in 0.18s ease-out;
}

.dsh-wb-memory-panel .dsh-wb-settings-head h2 {
  font-size: 14px;
  line-height: 1.35;
}

.dsh-wb-memory-body {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px 18px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.dsh-wb-memory-save {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 9px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-success-primary, #22c55e) 24%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #22c55e) 9%, transparent);
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 11px;
  font-weight: 600;
  line-height: 1.3;
}

.dsh-wb-memory-save.is-fresh {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 28%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 8%, transparent);
}

.dsh-wb-memory-save.is-fresh .dsh-wb-dot {
  background: var(--dsw-alias-state-warn-primary, #f59e0b);
}

.dsh-wb-memory-intro {
  margin: -2px 0 0;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11.5px;
  line-height: 1.55;
}

.dsh-wb-memory-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11px;
  line-height: 1.45;
  font-variant-numeric: tabular-nums;
}

.dsh-wb-memory-label {
  margin-bottom: 4px;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.dsh-wb-memory-path {
  padding: 9px 10px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base, #f8fafc);
}

.dsh-wb-memory-path-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.dsh-wb-memory-path-row code {
  flex: 1 1 auto;
  min-width: 0;
  color: var(--dsw-alias-label-primary, #111827);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  line-height: 1.5;
  word-break: break-all;
  user-select: text;
  -webkit-user-select: text;
}

.dsh-wb-memory-path-row button {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  margin: 0;
  padding: 0 7px;
  border: 0;
  border-radius: 7px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 8%, transparent);
  color: var(--dsw-alias-brand-primary, #3b82f6);
  font: inherit;
  font-size: 10.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.dsh-wb-memory-path-row button:hover {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 14%, transparent);
}

.dsh-wb-memory-path-row button:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, #3b82f6);
  outline-offset: 1px;
}

.dsh-wb-memory-help {
  margin: 0;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11px;
  line-height: 1.55;
}

.dsh-wb-memory-snapshot {
  flex: 0 0 auto;
  margin: 0;
  padding: 11px 12px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base, #f8fafc);
  color: var(--dsw-alias-label-primary, #111827);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: text;
  -webkit-user-select: text;
}

.dsh-wb-memory-loading {
  padding: 24px 4px;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 12px;
  text-align: center;
}

.dsh-wb-settings-head {
  flex: 0 0 auto;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 16px 12px 12px 18px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
}

.dsh-wb-settings:focus {
  outline: none;
}

.dsh-wb-settings-kicker {
  color: var(--dsw-alias-brand-primary, #3b82f6);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.dsh-wb-settings-head h2 {
  margin: 3px 0 0;
  font-size: 16px;
  font-weight: 650;
  line-height: 1.35;
}

.dsh-wb-form {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 18px 18px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.dsh-wb-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 12px;
  font-weight: 550;
}

.dsh-wb-field > span {
  line-height: 1.35;
}

.dsh-wb-field input,
.dsh-wb-field select {
  width: 100%;
  height: 34px;
  margin: 0;
  padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l2, #cbd5e1);
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  color: var(--dsw-alias-label-primary, #111827);
  font: inherit;
  font-size: 13px;
  font-weight: 400;
  outline: none;
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}

.dsh-wb-field input::placeholder {
  color: var(--dsw-alias-label-secondary, #64748b);
  opacity: 0.64;
}

.dsh-wb-field input:focus,
.dsh-wb-field select:focus {
  border-color: var(--dsw-alias-brand-primary, #3b82f6);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary, #3b82f6) 14%, transparent);
}

.dsh-wb-field small,
.dsh-wb-field-help {
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11px;
  font-weight: 400;
  line-height: 1.5;
}

.dsh-wb-field-help {
  display: block;
  margin-top: -6px;
}

.dsh-wb-field-row {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: 10px;
}

.dsh-wb-secret {
  position: relative;
  display: flex;
  align-items: center;
}

.dsh-wb-secret > .dsh-wb-icon {
  position: absolute;
  left: 10px;
  color: var(--dsw-alias-label-secondary, #64748b);
  pointer-events: none;
}

.dsh-wb-secret input {
  padding-left: 32px;
}

.dsh-wb-key-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: -3px;
}

.dsh-wb-key-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11px;
  line-height: 1.4;
}

.dsh-wb-key-status.is-missing .dsh-wb-dot {
  background: var(--dsw-alias-state-warn-primary, #f59e0b);
}

.dsh-wb-key-status.is-ready .dsh-wb-dot {
  background: var(--dsw-alias-state-success-primary, #22c55e);
}

.dsh-wb-link-btn {
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #64748b);
  font: inherit;
  font-size: 11px;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}

.dsh-wb-link-btn:hover:not(:disabled) {
  color: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-wb-disclosure {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  padding: 2px 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #64748b);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.dsh-wb-disclosure .dsh-wb-icon {
  transition: transform 0.15s ease;
}

.dsh-wb-disclosure[aria-expanded="true"] .dsh-wb-icon {
  transform: rotate(90deg);
}

.dsh-wb-endpoint {
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 9px;
  background: var(--dsw-alias-bg-base, #f8fafc);
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 10.5px;
  line-height: 1.45;
}

.dsh-wb-endpoint code {
  display: block;
  margin-top: 3px;
  color: var(--dsw-alias-label-primary, #111827);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  word-break: break-all;
}

.dsh-wb-audio-status {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-2, #f1f5f9);
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 11px;
  line-height: 1.45;
}

.dsh-wb-audio-status.is-warn {
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 9%, transparent);
  color: var(--dsw-alias-state-warn-primary, #b45309);
}

.dsh-wb-notice {
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 9px;
  font-size: 11.5px;
  line-height: 1.45;
}

.dsh-wb-notice.is-ok {
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary, #22c55e) 26%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #22c55e) 10%, transparent);
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-wb-notice.is-error {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 26%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 10%, transparent);
  color: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-wb-notice.is-warn {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 28%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 10%, transparent);
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-wb-primary-btn {
  flex: 0 0 auto;
  width: 100%;
  height: 36px;
  margin: 0;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  background: var(--dsw-alias-brand-primary, #3b82f6);
  color: var(--dsw-alias-label-primary-foreground, #ffffff);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: filter 0.14s ease, transform 0.14s ease;
}

.dsh-wb-primary-btn:hover:not(:disabled) {
  filter: brightness(1.06);
}

.dsh-wb-primary-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.dsh-wb-primary-btn:disabled {
  opacity: 0.55;
  cursor: default;
}

.dsh-wb-fineprint {
  margin: 0;
  color: var(--dsw-alias-label-secondary, #64748b);
  font-size: 10.5px;
  line-height: 1.55;
  opacity: 0.86;
}

@keyframes dsh-wb-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes dsh-wb-slide-in {
  from { opacity: 0; transform: translateX(10px); }
  to { opacity: 1; transform: translateX(0); }
}

@keyframes dsh-wb-pulse {
  0%, 100% { opacity: 0.45; transform: scale(0.9); }
  50% { opacity: 1; transform: scale(1.1); }
}

@keyframes dsh-wb-ripple {
  0% { opacity: 0.7; transform: scale(0.95); }
  100% { opacity: 0; transform: scale(1.28); }
}

@keyframes dsh-wb-bars {
  0%, 100% { height: 4px; opacity: 0.55; }
  50% { height: 13px; opacity: 1; }
}

@media (max-width: 1000px) and (min-width: 761px) {
  .dsh-wb-voice {
    width: calc(100% - 350px);
    gap: 9px;
    padding: 9px 10px;
  }
  .dsh-wb-voice-toggle > span {
    display: none;
  }
  .dsh-wb-voice-toggle {
    padding: 0 7px;
  }
}

@media (max-width: 760px) {
  .dsh-wb-header {
    flex-basis: 54px;
    height: 54px;
    padding: 0 8px 0 11px;
    gap: 8px;
  }
  .dsh-wb-live-bar {
    gap: 7px;
    min-height: 48px;
    padding: 6px 8px 5px 10px;
  }
  .dsh-wb-live-orb {
    flex-basis: 28px;
    width: 28px;
    height: 28px;
    border-radius: 9px;
  }
  .dsh-wb-live-actions {
    gap: 4px;
  }
  .dsh-wb-live-stop,
  .dsh-wb-live-toggle {
    height: 27px;
    padding: 0 7px;
    font-size: 11px;
  }
  .dsh-wb-live-step {
    display: none;
  }
  .dsh-wb-live-panel {
    max-height: 230px;
    padding: 8px 10px 9px;
  }
  .dsh-wb-live-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }
  .dsh-wb-live-stream {
    max-height: 122px;
  }
  .dsh-wb-brand-mark {
    flex-basis: 29px;
    width: 29px;
    height: 29px;
    border-radius: 9px;
  }
  .dsh-wb-heading {
    gap: 8px;
  }
  .dsh-wb-heading-copy {
    max-width: 100%;
  }
  .dsh-wb-title-btn {
    max-width: 100%;
    font-size: 13.5px;
  }
  .dsh-wb-title-input {
    width: 190px;
    max-width: 100%;
  }
  .dsh-wb-rev {
    display: none;
  }
  .dsh-wb-header-actions {
    gap: 5px;
  }
  .dsh-wb-header-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .dsh-wb-header-btn > span {
    display: none;
  }
  .dsh-wb-history {
    padding: 1px;
  }
  .dsh-wb-history .dsh-wb-icon-btn {
    width: 28px;
    height: 28px;
  }
  .dsh-wb-close-btn {
    width: 30px;
    height: 30px;
  }
  .dsh-wb-toolbar {
    left: 10px;
    right: 10px;
    top: 10px;
    flex-direction: row;
    align-items: center;
    gap: 6px;
    max-height: none;
    padding: 5px 7px;
    overflow-x: auto;
    overflow-y: hidden;
    border-radius: 14px;
    scrollbar-width: none;
  }
  .dsh-wb-toolbar::-webkit-scrollbar {
    display: none;
  }
  .dsh-wb-tool-list,
  .dsh-wb-toolbar-actions {
    flex-direction: row;
    align-items: center;
    gap: 2px;
  }
  .dsh-wb-tool {
    width: 32px;
    height: 32px;
  }
  .dsh-wb-toolbar-divider {
    width: 1px;
    height: 22px;
    margin: 0 1px;
  }
  .dsh-wb-colors {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0;
    padding: 0;
  }
  .dsh-wb-color {
    flex: 0 0 25px;
    width: 25px;
    height: 32px;
  }
  .dsh-wb-color > span {
    width: 17px;
    height: 17px;
  }
  .dsh-wb-clear-btn {
    flex-direction: row;
    width: 32px;
    min-height: 32px;
    height: 32px;
    padding: 0;
    gap: 0;
  }
  .dsh-wb-clear-btn > span {
    display: none;
  }
  .dsh-wb-clear-btn.is-confirming {
    width: auto;
    padding: 0 8px;
    gap: 4px;
  }
  .dsh-wb-clear-btn.is-confirming > span {
    display: inline;
    font-size: 10.5px;
  }
  .dsh-wb-empty {
    padding: 86px 20px 112px;
  }
  .dsh-wb-empty-orb {
    width: 44px;
    height: 44px;
    border-radius: 14px;
    margin-bottom: 10px;
  }
  .dsh-wb-empty h2 {
    font-size: 17px;
  }
  .dsh-wb-empty p {
    font-size: 12.5px;
    line-height: 1.6;
  }
  .dsh-wb-empty-kbd {
    display: none;
  }
  .dsh-wb-voice {
    left: 10px;
    right: 10px;
    bottom: 10px;
    width: auto;
    min-height: 62px;
    gap: 9px;
    padding: 9px 10px;
    transform: none;
    border-radius: 16px;
  }
  .dsh-wb-mic {
    flex-basis: 42px;
    width: 42px;
    height: 42px;
  }
  .dsh-wb-voice-headline {
    font-size: 12.5px;
  }
  .dsh-wb-voice-subline {
    font-size: 11px;
  }
  .dsh-wb-zoomer {
    right: 10px;
    bottom: 54px;
  }
  .dsh-wb-blank-nav {
    left: 10px;
    bottom: 12px;
    max-width: calc(100% - 20px);
    gap: 6px;
    transform: none;
  }
  .dsh-wb-activity { font-size: 12px; height: 34px; padding: 0 10px; gap: 6px; }
  .dsh-wb-blank-btn {
    height: 34px;
    padding: 0 10px;
  }
  .dsh-wb-dock {
    padding: 8px 10px 9px;
  }
  .dsh-wb-interaction {
    gap: 5px;
  }
  .dsh-wb-interaction-row {
    gap: 6px;
  }
  .dsh-wb-composer {
    gap: 6px;
  }
  .dsh-wb-composer-send {
    height: 38px;
    padding: 0 11px;
  }
  .dsh-wb-interaction-row .dsh-wb-mic {
    flex-basis: 36px;
    width: 36px;
    height: 36px;
  }
  .dsh-wb-dock-actions {
    height: 38px;
  }
  .dsh-wb-voice-live {
    padding-left: 42px;
    font-size: 10.5px;
  }
  .dsh-wb-sync-chip {
    display: none;
  }
  .dsh-wb-errorbar {
    top: 64px;
    max-width: calc(100% - 20px);
  }
  .dsh-wb-errorbar > span {
    max-width: 52vw;
  }
  .dsh-wb-settings {
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
    border-radius: 0;
  }
  .dsh-wb-memory-panel {
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
    border-radius: 0;
  }
}

@media (max-width: 520px) {
  .dsh-wb-activity-text { display: none; }
  .dsh-wb-brand-mark { display: none; }
  .dsh-wb-heading-meta { overflow: hidden; }
  .dsh-wb-header-actions { gap: 3px; }
  .dsh-wb-question {
    font-size: 14px;
    gap: 8px;
  }
  .dsh-wb-question strong {
    display: none;
  }
  .dsh-wb-live-bar {
    flex-wrap: wrap;
  }
  .dsh-wb-live-copy {
    flex-basis: calc(100% - 40px);
  }
  .dsh-wb-live-actions {
    width: 100%;
    justify-content: flex-end;
  }
  .dsh-wb-effort {
    margin-right: auto;
  }
  .dsh-wb-live-toggle > span {
    display: none;
  }
  .dsh-wb-live-say {
    font-size: 11.5px;
  }
  .dsh-wb-live-count {
    font-size: 10px;
    padding: 1px 5px;
  }
  .dsh-wb-voice-toggle > span {
    display: none;
  }
  .dsh-wb-voice-toggle {
    padding: 0 7px;
  }
  .dsh-wb-voice-subline {
    max-width: 40vw;
  }
  .dsh-wb-field-row {
    grid-template-columns: 1fr;
  }
  .dsh-wb-composer-send {
    padding: 0 10px;
  }
  .dsh-wb-composer-send > span {
    display: none;
  }
  .dsh-wb-blank-btn {
    padding: 0 9px;
    font-size: 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-wb-activity-dots i { animation: none; }
  .dsh-wb-overlay,
  .dsh-wb-overlay *,
  .dsh-wb-card {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
.dsh-wb-error-report {
  position: fixed;
  z-index: 2147483000;
  left: 16px;
  right: 16px;
  bottom: 120px;
  max-height: 50vh;
  overflow: auto;
  padding: 12px 14px 10px;
  border: 1px solid #fecaca;
  border-radius: 12px;
  background: #fff7f7;
  color: #991b1b;
  font: 12px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.18);
}

.dsh-wb-error-report-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 4px;
}

.dsh-wb-error-report-head strong {
  font-size: 13px;
  font-weight: 650;
}

.dsh-wb-error-report-head button {
  flex: 0 0 auto;
  height: 26px;
  padding: 0 11px;
  border: 1px solid #fca5a5;
  border-radius: 7px;
  background: #ffffff;
  color: #991b1b;
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}

.dsh-wb-error-report p {
  margin: 0 0 6px;
}

.dsh-wb-error-report details {
  margin-top: 4px;
}

.dsh-wb-error-report summary {
  color: #b45309;
  cursor: pointer;
  font-size: 11px;
}

.dsh-wb-error-report pre {
  margin: 6px 0 0;
  padding: 8px;
  border-radius: 7px;
  background: #ffffff;
  font: 10.5px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;
  white-space: pre-wrap;
  word-break: break-word;
}

/* Open history over the board without moving the viewport or the drawing. */
.dsh-wb-live-panel {
  position: absolute;
  right: 12px;
  top: calc(100% + 5px);
  width: min(368px, calc(100% - 24px));
  max-height: min(44vh, 390px);
  padding: 14px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 14px;
  box-shadow: 0 8px 30px #0f172a16;
  overscroll-behavior: contain;
}
.dsh-wb-live-grid { display: flex; flex-direction: column-reverse; align-items: stretch; gap: 10px; }
.dsh-wb-live-bar { min-height: 44px; padding: 4px 14px; }
@media (max-width: 840px) {
  .dsh-wb-live-bar { flex-wrap: wrap; gap: 4px; }
  .dsh-wb-live-actions { flex-wrap: wrap; }
  .dsh-wb-live-copy { flex-basis: 140px; }
}

/* A4 export is isolated from the editable canvas and the chat composer. */
.dsh-wb-export-trigger:disabled { opacity: .48; cursor: default; }
.dsh-wb-export {
  --export-accent: var(--dsw-alias-state-business-primary, #4176e6);
  --export-stroke: var(--dsw-alias-border-l2, #dfe3eb);
  --export-muted: var(--dsw-alias-label-secondary, #596479);
  --export-bg: var(--dsw-alias-bg-layer-1, white);
  --export-tray: color-mix(in srgb, var(--export-muted) 9%, var(--export-bg));
  color: var(--dsw-alias-label-primary, #152035);
  background: var(--export-bg);
  border: 1px solid var(--export-stroke);
  border-radius: 16px;
  padding: 0;
  margin: auto;
  width: min(980px, 94vw);
  max-width: 96vw;
  max-height: 94dvh;
  box-shadow: 0 20px 90px #0f172a40;
  font: inherit;
  overscroll-behavior: contain;
}
.dsh-wb-export::backdrop { background: rgba(13, 21, 38, .44); }
.dsh-wb-export > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px 10px 22px;
  font-size: 15px;
  border-bottom: 1px solid var(--export-stroke);
}
.dsh-wb-export-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 292px;
}
.dsh-wb-export-preview, .dsh-wb-crop-view {
  display: flex;
  flex-direction: column;
  background: var(--export-tray);
  gap: 14px;
  padding: 24px 24px 16px;
  text-align: center;
  color: var(--export-muted);
  font-size: 12px;
  min-height: clamp(430px, 64dvh, 620px);
}
.dsh-wb-crop-view { height: min(78dvh, 750px); min-height: 280px; padding: 14px; }
.dsh-wb-export-stage {
  container-type: size;
  flex: 1 1 auto;
  display: grid;
  place-items: center;
  min-height: 0;
}
.dsh-wb-export-paper, .dsh-wb-crop-surface {
  display: grid;
  place-items: center;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  width: min(100cqw, 100cqh * var(--ratio));
  aspect-ratio: var(--ratio);
  background: #fff;
  box-shadow: 0 1px 4px #0f172a18, 0 8px 25px #0f172a0a;
}
.dsh-wb-crop-surface {
  position: relative;
  overflow: hidden;
  cursor: crosshair;
  touch-action: none;
  user-select: none;
}
.dsh-wb-crop-surface canvas { width: 100%; height: 100%; pointer-events: none; }
.dsh-wb-crop-surface > span {
  position: absolute;
  border: 2px solid #326be4;
  box-shadow: 0 0 0 200vmax rgba(15, 23, 42, .38);
  pointer-events: none;
}
.dsh-wb-crop-tools { display: flex; align-items: center; gap: 8px; justify-content: flex-end; }
.dsh-wb-crop-tools > span { margin-right: auto; text-align: left; }
.dsh-wb-export-options {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 24px 20px;
  border-inline-start: 1px solid var(--export-stroke);
}
.dsh-wb-export-options fieldset { padding: 0; border: 0; margin: 0; min-width: 0; }
.dsh-wb-export-options legend { margin: 0 0 10px; padding: 0; font-weight: 600; }
.dsh-wb-export-options p, .dsh-wb-export-results [role="status"] {
  color: var(--export-muted);
  font-size: 12px;
  line-height: 1.55;
  margin: 10px 0 0;
  overflow-wrap: anywhere;
}
.dsh-wb-export-options button, .dsh-wb-crop-tools button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 10px;
  margin: 0;
  font: inherit;
  font-weight: 500;
  color: inherit;
  background: var(--export-bg);
  border: 1px solid var(--export-stroke);
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
}
.dsh-wb-export-options button:disabled { opacity: .5; cursor: default; }
.dsh-wb-export button:hover:not(:disabled) { border-color: var(--export-accent); }
.dsh-wb-export button:focus-visible { outline: 2px solid var(--export-accent); outline-offset: 2px; }
.dsh-wb-export-scopes { display: grid; gap: 6px; }
.dsh-wb-export-scopes button { justify-content: space-between; min-height: 38px; }
.dsh-wb-export-scopes button[aria-pressed="true"] {
  border-color: var(--export-accent);
  background: color-mix(in srgb, var(--export-accent) 8%, var(--export-bg));
}
.dsh-wb-export-scopes svg { color: var(--export-accent); }
.dsh-wb-export-directions { display: flex; padding: 3px; background: var(--export-tray); border-radius: 9px; }
.dsh-wb-export-directions button {
  flex: 1;
  border: 0;
  font-size: 12px;
  padding: 6px 4px;
  color: var(--export-muted);
  background: transparent;
}
.dsh-wb-export-directions button[aria-pressed="true"] {
  background: var(--export-bg);
  color: inherit;
  box-shadow: 0 1px 4px #0f172a24;
  border-radius: 6px;
}
.dsh-wb-export-results { display: grid; gap: 8px; margin-top: auto; }
.dsh-wb-export-results button { min-height: 40px; }
.dsh-wb-export-results small { color: var(--export-muted); font-size: 11px; }
.dsh-wb-export-results .dsh-wb-export-pdf { color: white; background: #3065d6; border-color: transparent; }
.dsh-wb-export-results .dsh-wb-export-pdf:hover:not(:disabled) { background: #2658c2; }
@media (max-width: 700px) {
  .dsh-wb-export-layout { grid-template-columns: minmax(0, 1fr); }
  .dsh-wb-export-preview { min-height: 0; height: clamp(155px, 34dvh, 320px); padding: 14px; gap: 8px; }
  .dsh-wb-export-options { padding: 14px; border: 0; gap: 14px; }
  .dsh-wb-export-options legend { margin-bottom: 6px; }
  .dsh-wb-export-scopes { display: flex; flex-wrap: wrap; }
  .dsh-wb-export-scopes button { flex: auto; font-size: 12px; justify-content: center; }
  .dsh-wb-crop-tools { flex-wrap: wrap; }
  .dsh-wb-crop-tools span { flex-basis: 100%; }
  .dsh-wb-heading-copy .dsh-wb-title-btn { max-width: 100%; }
}
`;

// client/src/WhiteboardCard.jsx
var WhiteboardUiBoundary = class extends import_react11.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error("[dsh-whiteboard] UI render failed", error, info?.componentStack);
  }
  render() {
    if (this.state.error) {
      const detail = String(this.state.error?.stack || this.state.error);
      const t = this.props.t ?? ((key) => key);
      return /* @__PURE__ */ (0, import_react11.createElement)("div", { "data-dsh-wb-error-report": "", className: "dsh-wb-error-report", role: "alert" }, /* @__PURE__ */ (0, import_react11.createElement)("div", { className: "dsh-wb-error-report-head" }, /* @__PURE__ */ (0, import_react11.createElement)("strong", null, t("ui.error.title")), /* @__PURE__ */ (0, import_react11.createElement)("button", { type: "button", onClick: () => this.setState({ error: null }) }, t("ui.error.retry"))), /* @__PURE__ */ (0, import_react11.createElement)("p", null, t("ui.error.body")), /* @__PURE__ */ (0, import_react11.createElement)("details", null, /* @__PURE__ */ (0, import_react11.createElement)("summary", null, t("ui.error.details")), /* @__PURE__ */ (0, import_react11.createElement)("pre", null, detail)));
    }
    return this.props.children;
  }
};
function WhiteboardCard({ sessionId, client, t, inputActions, useInput, useSession, fileActions }) {
  const snapshot = (0, import_react11.useSyncExternalStore)(client.subscribe, client.getSnapshot, client.getSnapshot);
  const draft = useInput((state) => state.draft);
  const phase = useInput((state) => state.phase);
  const useSessionHook = typeof useSession === "function" ? useSession : (selector) => void 0;
  const sessionRunning = useSessionHook((state) => state?.running);
  const running = Boolean(sessionRunning || snapshot.live?.running) && !snapshot.live?.paused;
  const triggerRef = (0, import_react11.useRef)(null);
  const submitTranscriptRef = (0, import_react11.useRef)(null);
  const pendingVoiceRef = (0, import_react11.useRef)([]);
  const draftRef = (0, import_react11.useRef)(draft ?? "");
  draftRef.current = draft ?? "";
  const runningRef = (0, import_react11.useRef)(running);
  runningRef.current = running;
  (0, import_react11.useEffect)(() => {
    client.retain();
    return () => client.release();
  }, [client]);
  (0, import_react11.useEffect)(() => {
    client.observeSession(sessionRunning);
  }, [client, sessionRunning]);
  (0, import_react11.useEffect)(() => {
    if (phase !== "plain" || pendingVoiceRef.current.length === 0 || !inputActions) return;
    const combined = pendingVoiceRef.current.splice(0).join("\n");
    const current = draftRef.current;
    inputActions.setDraft(current.trim() ? `${current.replace(/\s+$/, "")}
${combined}` : combined);
  }, [phase, draft, inputActions]);
  submitTranscriptRef.current = async (text) => {
    const clean = String(text ?? "").trim();
    if (!clean) return "empty";
    if (phase && phase !== "plain") {
      pendingVoiceRef.current = [...pendingVoiceRef.current.slice(-4), clean];
      return "locked";
    }
    if (typeof client.sendMessage === "function" && typeof client.sendPrompt === "function") {
      try {
        const mode = runningRef.current ? "steer" : "queue";
        const result = await client.sendMessage(clean, mode);
        if (!result?.ok) return "error";
        return mode === "steer" ? "steered" : "sent";
      } catch {
        return "error";
      }
    }
    if (!inputActions) return "locked";
    const current = draft ?? "";
    if (current.trim() === "") {
      inputActions.setDraft(clean);
      inputActions.submit();
      return "sent";
    }
    inputActions.setDraft(`${current.replace(/\s+$/, "")}
${clean}`);
    return "drafted";
  };
  const board = snapshot.board;
  const count = board?.elements?.length ?? 0;
  const loading = snapshot.loading && !board;
  const offline = Boolean(snapshot.error);
  const connectionError = offline && !board;
  const syncing = snapshot.syncing;
  const agentUpdated = Boolean(snapshot.agentUnread) && !offline && !syncing;
  let subtitle;
  if (loading) subtitle = t("card.loading");
  else if (connectionError) subtitle = t("card.error");
  else if (offline) subtitle = t("card.subtitle.offline");
  else if (syncing) subtitle = t("card.subtitle.syncing");
  else if (agentUpdated) subtitle = t("card.subtitle.agent").replace("{count}", String(count));
  else if (count > 0) subtitle = t("card.subtitle.count").replace("{count}", String(count));
  else subtitle = t("card.subtitle.blank");
  const action = connectionError ? t("board.retry") : t("card.open");
  const title = board?.title && board.title !== "\u5171\u4EAB\u767D\u677F" ? board.title : t("board.aria");
  const hint = /* @__PURE__ */ (0, import_react11.createElement)("span", { className: "dsh-wb-card-hint" }, count > 0 && /* @__PURE__ */ (0, import_react11.createElement)(MiniPreview, { board }), /* @__PURE__ */ (0, import_react11.createElement)("strong", null, title), /* @__PURE__ */ (0, import_react11.createElement)("span", null, subtitle), connectionError && /* @__PURE__ */ (0, import_react11.createElement)("span", null, snapshot.error));
  const open = () => {
    if (loading) return;
    if (connectionError) {
      client.retry();
      return;
    }
    client.setOpen(true);
  };
  const close = () => {
    client.setOpen(false);
    triggerRef.current?.focus?.({ preventScroll: true });
  };
  return /* @__PURE__ */ (0, import_react11.createElement)(WhiteboardUiBoundary, { t }, /* @__PURE__ */ (0, import_react11.createElement)("style", null, styles_default), /* @__PURE__ */ (0, import_react11.createElement)("div", { className: "dsh-wb-card-wrap", "data-dsh-whiteboard-card": "" }, /* @__PURE__ */ (0, import_react11.createElement)(
    import_client.Tooltip,
    {
      label: hint,
      side: "top",
      portal: true,
      delayMs: 320,
      focusDelayMs: 320,
      maxWidth: 264,
      disabled: snapshot.open
    },
    /* @__PURE__ */ (0, import_react11.createElement)(
      "button",
      {
        ref: triggerRef,
        type: "button",
        className: `dsh-wb-card ${agentUpdated ? "has-agent-update" : ""} ${offline ? "has-error" : ""}`,
        onClick: open,
        "aria-disabled": loading,
        "aria-busy": loading || syncing,
        "aria-haspopup": connectionError ? void 0 : "dialog",
        "aria-expanded": connectionError ? void 0 : snapshot.open,
        "aria-label": `${action} \xB7 ${title} \xB7 ${subtitle}`
      },
      /* @__PURE__ */ (0, import_react11.createElement)("span", { className: "dsh-wb-card-mark", "aria-hidden": "true" }, /* @__PURE__ */ (0, import_react11.createElement)(Icon, { name: "board", size: 16, strokeWidth: 1.9 })),
      /* @__PURE__ */ (0, import_react11.createElement)("span", null, t("card.title")),
      offline ? /* @__PURE__ */ (0, import_react11.createElement)("span", { className: "dsh-wb-card-status" }, connectionError ? action : t("card.offline")) : count > 0 && /* @__PURE__ */ (0, import_react11.createElement)("span", { className: "dsh-wb-card-count" }, count)
    )
  )), snapshot.open && board && /* @__PURE__ */ (0, import_react11.createElement)(
    WhiteboardOverlay,
    {
      client,
      fileActions,
      board,
      live: snapshot.live,
      running,
      t,
      onClose: close,
      transcriptSubmitRef: submitTranscriptRef,
      inputActions,
      useInput
    }
  ));
}

// client/src/session-control.js
function createSessionPromptSender(sessions, sessionId) {
  return async (text, mode = "queue", image = null, preempt = false) => {
    const clean = String(text ?? "").trim();
    if (!clean) return { ok: false, error: "\u4E0D\u80FD\u53D1\u9001\u7A7A\u767D\u6D88\u606F\u3002" };
    const binding = sessions?.binding?.(sessionId);
    const session = binding?.session;
    if (!session) return { ok: false, error: "\u5F53\u524D\u4F1A\u8BDD\u8FD8\u5728\u51C6\u5907\u4E2D\uFF0C\u8BF7\u7A0D\u7B49\u4E00\u79D2\u518D\u8BD5\u3002" };
    let handle;
    try {
      const attachments = image ? [{ type: "image", value: image }] : [];
      const content = [];
      if (image) content.push({
        type: "image",
        mediaType: "image/png",
        name: image.name,
        data: image.previewUrl.slice("data:image/png;base64,".length)
      });
      content.push({ type: "text", text: clean });
      if (preempt && mode === "steer" && session.cancel) {
        try {
          await session.cancel();
        } catch {
        }
      }
      handle = session.beginSubmission({ mode, text: clean, attachments });
      const result = await session.prompt(content, mode, void 0, handle.requestId);
      if (!result?.ok) {
        try {
          handle.abandon();
        } catch {
        }
        return { ok: false, error: result?.error?.message || "\u53D1\u9001\u5931\u8D25" };
      }
      return { ok: true, mode };
    } catch (error) {
      try {
        handle?.abandon();
      } catch {
      }
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  };
}

// client/src/index.jsx
var inject = ["slots", "locale", "connection", "sessions"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-whiteboard: locale dictionaries");
  const clients = /* @__PURE__ */ new Map();
  const clientFor = (sessionId) => {
    let client = clients.get(sessionId);
    if (!client) {
      client = new WhiteboardClient({
        sessionId,
        fallbackError: zh["error.generic"],
        rpcCall: (endpoint, payload, signal) => ctx.connection.rpc.call("/whiteboard", endpoint, payload, signal),
        openVoiceSocket: () => ctx.connection.openWebSocket("/whiteboard/voice"),
        sendPrompt: createSessionPromptSender(ctx.sessions, sessionId)
      });
      clients.set(sessionId, client);
    }
    return client;
  };
  ctx.slots.inject("conversation.composer.dock", () => ctx.slots.register({
    name: "conversation.composer.dock",
    id: "dsh-whiteboard-card",
    order: 20,
    locale: NS,
    inject: (sessionId) => ({ client: clientFor(sessionId), fileActions: ctx.get?.("fileActions") })
  }, WhiteboardCard));
  ctx.effect(() => () => {
    for (const client of clients.values()) client.stopSync();
    clients.clear();
  }, "dsh-whiteboard: stop session sync");
}

    return module.exports;
  },
});
