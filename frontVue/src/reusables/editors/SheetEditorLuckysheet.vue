<template>
  <div class="sheet-wrap">
    <div class="sheet-toolbar">
      <el-button size="small" @click="addRow">新增行</el-button>
      <el-button size="small" @click="addCol">新增列</el-button>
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
// 提供一个最小 spectrum stub，防止缺失插件时报错
if (!window.$.fn.spectrum) {
  window.$.fn.spectrum = function () { return this; };
}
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
    let detachListeners = null;
    let guardTimer = null;
    let guardActive = false;
    const lastScroll = { x: 0, y: 0 };

    // 在 Luckysheet 触发点击/聚焦后的短时间内，如果窗口被强制滚到顶部，则立即拉回原位置
    const armScrollGuard = () => {
      lastScroll.x = window.scrollX;
      lastScroll.y = window.scrollY;
      guardActive = true;
      clearTimeout(guardTimer);
      guardTimer = setTimeout(() => { guardActive = false; }, 800);
    };

    const handleWindowScroll = () => {
      if (!guardActive) return;
      if (window.scrollY < lastScroll.y - 4) {
        window.scrollTo(lastScroll.x, lastScroll.y);
      }
    };

    const bindScrollLock = () => {
      const el = document.getElementById(containerId);
      if (!el) return;
      const events = ['mousedown', 'touchstart', 'focusin'];
      events.forEach(evt => el.addEventListener(evt, armScrollGuard, { passive: true, capture: true }));
      window.addEventListener('scroll', handleWindowScroll, { passive: true });
      detachListeners = () => {
        events.forEach(evt => el.removeEventListener(evt, armScrollGuard, { capture: true }));
        window.removeEventListener('scroll', handleWindowScroll);
        clearTimeout(guardTimer);
      };
    };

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
        showinfobar: false, // 隐藏左上角“返回”信息区，避免误点
        data,
        hook: {
          updated() {
            // 可在每次变更时同步，如过于频繁可只保留按钮同步
          }
        }
      });

      // 初始化时也确保页面位置不被重置
      armScrollGuard();
    };

    const syncToModel = () => {
      const sheets = luckysheet.getluckysheetfile();
      emit('update:modelValue', { kind: 'sheet', sheets });
    };

    const activeSheetIndex = () => {
      const current = luckysheet?.getluckysheetfile()?.findIndex(s => s.status === 1);
      if (current !== -1) return current;
      return 0;
    };

    const addRow = () => {
      try {
        const idx = activeSheetIndex();
        const file = luckysheet.getluckysheetfile()[idx];
        const rowCount = file?.data?.length || file?.row || 0;
        luckysheet.insertRow(rowCount, 1, idx);
      } catch (err) {
        console.warn('addRow failed', err);
      }
    };

    const addCol = () => {
      try {
        const idx = activeSheetIndex();
        const file = luckysheet.getluckysheetfile()[idx];
        const colCount = (file?.data && file.data[0]?.length) || file?.column || 0;
        luckysheet.insertColumn(colCount, 1, idx);
      } catch (err) {
        console.warn('addCol failed', err);
      }
    };

    onMounted(() => {
      nextTick(() => {
        init();
        bindScrollLock();
      });
    });

    onBeforeUnmount(() => {
      // luckysheet 没有 destroy，简单清空容器
      const el = document.getElementById(containerId);
      if (el) el.innerHTML = '';
      detachListeners?.();
    });

    return { containerId, syncToModel, addRow, addCol };
  }
};
</script>

<style scoped>
.sheet-wrap { display: grid; gap: 8px; }
.sheet-toolbar { display: flex; gap: 10px; align-items: center; }
.luckysheet-container { width: 100%; height: 520px; border: 1px solid var(--border); }
</style>
