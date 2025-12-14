<template>
  <div class="sheet-wrap">
    <div class="sheet-toolbar">
      <el-button size="small" @click="syncToModel">同步到笔记</el-button>
      <span class="muted">（编辑后点击同步即可保存当前表格状态）</span>
    </div>
    <div :id="containerId" class="luckysheet-container"></div>
  </div>
</template>

<script>
import { onMounted, onBeforeUnmount, ref, nextTick } from 'vue';
import $ from 'jquery';
// 先设置全局，再按需 require luckysheet，确保其拿到 $。
window.$ = window.jQuery = $;
// luckysheet 依赖 jquery-mousewheel 扩展滚轮事件
require('jquery-mousewheel');
// 按需 require 以确保初始化阶段能拿到全局 $
const luckysheet = require('luckysheet');
import 'luckysheet/dist/plugins/css/pluginsCss.css';
import 'luckysheet/dist/plugins/plugins.css';
import 'luckysheet/dist/css/luckysheet.css';
import 'luckysheet/dist/assets/iconfont/iconfont.css';
// 插件需在全局 jQuery 之后加载
require('luckysheet/dist/plugins/js/plugin.js');

export default {
  name: 'SheetEditorLuckysheet',
  props: {
    modelValue: { type: Object, required: true }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const containerId = 'luckysheet-' + Math.random().toString(36).slice(2, 8);
    const sheetRef = ref(null);

    const init = () => {
      const fallbackSheet = {
        name: 'Sheet1',
        color: '#2ec7c9',
        status: 1,
        order: 0,
        row: 50,
        column: 26,
        data: [
          [{ v: '字段' }, { v: '说明' }],
          [{ v: '标题' }, { v: '' }],
          [{ v: '负责人' }, { v: '' }]
        ]
      };

      // luckysheet 在 create 时要求至少存在一个 sheet，否则内部统计对象为 undefined
      const data = Array.isArray(props.modelValue?.sheets) && props.modelValue.sheets.length
        ? props.modelValue.sheets
        : [fallbackSheet];

      // 清理容器避免重复渲染遗留
      const el = document.getElementById(containerId);
      if (el) el.innerHTML = '';

      luckysheet.create({
        container: containerId,
        lang: 'zh',
        allowUpdate: true,
        data,
        hook: {
          updated() {
            // 可在每次变更时同步，如过于频繁可只保留按钮同步
          }
        }
      });
    };

    const syncToModel = () => {
      const sheets = luckysheet.getluckysheetfile();
      emit('update:modelValue', { kind: 'sheet', sheets });
    };

    onMounted(() => {
      nextTick(init);
    });

    onBeforeUnmount(() => {
      // luckysheet 没有 destroy，简单清空容器
      const el = document.getElementById(containerId);
      if (el) el.innerHTML = '';
    });

    return { containerId, syncToModel };
  }
};
</script>

<style scoped>
.sheet-wrap { display: grid; gap: 8px; }
.sheet-toolbar { display: flex; gap: 10px; align-items: center; }
.luckysheet-container { width: 100%; height: 520px; border: 1px solid var(--border); }
</style>
