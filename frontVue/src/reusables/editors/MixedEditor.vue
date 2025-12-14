<template>
  <div class="mixed-wrap">
    <el-tabs v-model="activeTab" @tab-change="handleTab">
      <el-tab-pane label="文档" name="doc">
        <DocEditor :model-value="local.doc" @update:modelValue="updatePart('doc', $event)" />
      </el-tab-pane>
      <el-tab-pane label="表格" name="sheet">
        <SheetEditor
          :key="sheetKey"
          :model-value="local.sheet"
          @update:modelValue="updatePart('sheet', $event)"
        />
      </el-tab-pane>
      <el-tab-pane label="流程图" name="flow">
        <FlowEditor :model-value="local.flow" @update:modelValue="updatePart('flow', $event)" />
      </el-tab-pane>
      <el-tab-pane label="画布" name="canvas">
        <CanvasEditor :model-value="local.canvas" @update:modelValue="updatePart('canvas', $event)" />
      </el-tab-pane>
      <el-tab-pane label="PPT" name="ppt">
        <PptEditor :model-value="local.ppt" @update:modelValue="updatePart('ppt', $event)" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import DocEditor from './DocEditorTipTap.vue';
import SheetEditor from './SheetEditorLuckysheet.vue';
import FlowEditor from './FlowEditorFabric.vue';
import CanvasEditor from './CanvasEditorFabric.vue';
import PptEditor from './PptEditorReveal.vue';

const docTemplate = () => ({ kind: 'doc', text: '' });
const sheetTemplate = () => ({ kind: 'sheet', sheets: [] });
const canvasTemplate = () => ({ kind: 'canvas', json: null });
const flowTemplate = () => ({ kind: 'flow', nodes: [], edges: [] });
const pptTemplate = () => ({ kind: 'ppt', slides: [] });

export default {
  name: 'MixedEditor',
  components: { DocEditor, SheetEditor, FlowEditor, CanvasEditor, PptEditor },
  props: {
    modelValue: { type: Object, required: true }
  },
  emits: ['update:modelValue'],
  data() {
    return {
      activeTab: this.modelValue?.active || 'doc',
      local: this.normalize(this.modelValue),
      sheetKey: 1
    };
  },
  watch: {
    modelValue: {
      deep: true,
      handler(val) {
        const normalized = this.normalize(val);
        const same = JSON.stringify(normalized) === JSON.stringify(this.local);
        if (!same) {
          this.local = normalized;
          this.activeTab = normalized.active || 'doc';
        }
      }
    }
  },
  methods: {
    normalize(val) {
      const safe = val && typeof val === 'object' ? val : {};
      return {
        kind: 'mixed',
        active: safe.active || 'doc',
        doc: { ...docTemplate(), ...(safe.doc || {}) },
        sheet: { ...sheetTemplate(), ...(safe.sheet || {}) },
        canvas: { ...canvasTemplate(), ...(safe.canvas || {}) },
        flow: { ...flowTemplate(), ...(safe.flow || {}) },
        ppt: { ...pptTemplate(), ...(safe.ppt || {}) }
      };
    },
    updatePart(key, val) {
      const next = {
        ...this.local,
        [key]: val,
        active: this.activeTab,
        kind: 'mixed'
      };
      this.local = next;
      this.$emit('update:modelValue', next);
    },
    handleTab(name) {
      this.activeTab = name;
      if (name === 'sheet') {
        // 强制重建表格以修正隐藏后尺寸错乱
        this.sheetKey += 1;
      }
      const next = { ...this.local, active: name, kind: 'mixed' };
      this.local = next;
      this.$emit('update:modelValue', next);
    }
  }
};
</script>

<style scoped>
.mixed-wrap {
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.03);
}
</style>
