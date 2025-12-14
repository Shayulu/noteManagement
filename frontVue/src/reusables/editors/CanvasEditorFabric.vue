<template>
  <div class="canvas-wrap">
    <div class="canvas-toolbar">
      <el-color-picker v-model="stroke" size="small" />
      <el-slider v-model="width" :min="1" :max="20" style="width:140px" />
      <el-button size="small" @click="setMode('draw')" :type="mode==='draw' ? 'primary' : ''">画笔</el-button>
      <el-button size="small" @click="setMode('erase')" :type="mode==='erase' ? 'primary' : ''">橡皮</el-button>
      <el-button size="small" @click="clearCanvas" type="danger" plain>清空</el-button>
    </div>
    <canvas ref="canvasRef" class="board"></canvas>
  </div>
</template>

<script>
import * as fabric from 'fabric';
import { onMounted, onBeforeUnmount, ref, watch } from 'vue';

export default {
  name: 'CanvasEditorFabric',
  props: {
    modelValue: { type: Object, required: true }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const canvasRef = ref(null);
    const canvas = ref(null);
    const BG_COLOR = '#0b1222';
    const stroke = ref(props.modelValue?.stroke || '#4cc9f0');
    const width = ref(props.modelValue?.width || 4);
    const mode = ref('draw');

    const init = () => {
      canvas.value = new fabric.Canvas(canvasRef.value, {
        isDrawingMode: true,
        backgroundColor: BG_COLOR
      });
      const h = calcHeight();
      canvas.value.setHeight(h);
      canvas.value.setWidth(calcWidth());
      applyBrush();

      if (props.modelValue?.json) {
        canvas.value.loadFromJSON(props.modelValue.json, () => {
          canvas.value.renderAll();
        });
      }

      canvas.value.on('path:created', sync);
      canvas.value.on('object:modified', sync);
      canvas.value.on('object:added', sync);
    };

    const applyBrush = () => {
      if (!canvas.value) return;
      if (!canvas.value.freeDrawingBrush) {
        // Fabric v5 may not create a default brush until the first draw; ensure it exists.
        canvas.value.freeDrawingBrush = new fabric.PencilBrush(canvas.value);
      }
      const brush = canvas.value.freeDrawingBrush;
      brush.color = mode.value === 'erase' ? BG_COLOR : stroke.value;
      brush.width = width.value;
    };

    const sync = () => {
      const json = canvas.value.toJSON();
      emit('update:modelValue', { kind: 'canvas', json, stroke: stroke.value, width: width.value });
    };

    const setMode = val => {
      mode.value = val;
      applyBrush();
    };

    const clearCanvas = () => {
      canvas.value.clear();
      canvas.value.set('backgroundColor', BG_COLOR);
      canvas.value.renderAll();
      applyBrush();
      sync();
    };

    onMounted(init);
    onBeforeUnmount(() => {
      canvas.value?.dispose();
    });

    watch([stroke, width], applyBrush);

    const calcHeight = () => {
      const h = Math.max(620, Math.min(920, window.innerHeight - 160));
      return h;
    };

    const calcWidth = () => {
      const parent = canvasRef.value?.parentElement;
      const base = parent ? parent.clientWidth : 1200;
      return Math.max(base, 1200);
    };

    return { canvasRef, stroke, width, mode, setMode, clearCanvas };
  }
};
</script>

<style scoped>
.canvas-wrap { display: grid; gap: 10px; }
.canvas-toolbar { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.board { border: 1px solid var(--border); border-radius: 12px; width: 100%; }
</style>
