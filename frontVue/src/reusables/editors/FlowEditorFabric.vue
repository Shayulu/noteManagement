<template>
  <div class="flow-wrap">
    <div class="toolbar">
      <el-button size="small" @click="addNode('rect')">矩形</el-button>
      <el-button size="small" @click="addNode('ellipse')">圆形</el-button>
      <el-button size="small" @click="addNode('diamond')">决策</el-button>
      <el-button size="small" :type="mode==='connect' ? 'primary' : ''" @click="toggleConnect">连接</el-button>
      <el-button size="small" type="danger" plain @click="deleteSelected">删除选中</el-button>
      <el-button size="small" type="info" plain @click="resetView">重置视图</el-button>
      <span class="muted">提示：连接模式下，依次点击起点与终点创建箭头；双击节点可编辑文字。</span>
    </div>
    <canvas ref="canvasRef" class="flow-board"></canvas>
  </div>
</template>

<script>
import * as fabric from 'fabric';
import { onMounted, onBeforeUnmount, ref, watch, reactive } from 'vue';

export default {
  name: 'FlowEditorFabric',
  props: {
    modelValue: { type: Object, required: true }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const canvasRef = ref(null);
    const canvas = ref(null);
    const nodes = reactive([]); // {id,type,text,left,top,ref}
    const edges = reactive([]); // {id,from,to,line,arrow}
    const mode = ref('select');
    const connectFrom = ref(null);
    const isHydrating = ref(false);

    const genId = prefix => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

    const shapeFactory = (type) => {
      const base = { fill: '#111827', stroke: '#4cc9f0', strokeWidth: 2, rx: 6, ry: 6, width: 140, height: 80, originX: 'center', originY: 'center' };
      if (type === 'rect') return new fabric.Rect(base);
      if (type === 'ellipse') return new fabric.Ellipse({ ...base, rx: 70, ry: 38, width: undefined, height: undefined });
      if (type === 'diamond') return new fabric.Polygon([
        { x: 0, y: -40 },
        { x: 70, y: 0 },
        { x: 0, y: 40 },
        { x: -70, y: 0 }
      ], { ...base, rx: 0, ry: 0 });
      return new fabric.Rect(base);
    };

    const addNode = (type = 'rect', payload = null) => {
      const node = payload || {
        id: genId('node'),
        type,
        text: '节点',
        left: 120,
        top: 120
      };

      const shape = shapeFactory(node.type);
      const label = new fabric.Textbox(node.text || '', {
        fontSize: 14,
        fill: '#e6ecf5',
        width: 110,
        textAlign: 'center',
        originX: 'center',
        originY: 'center'
      });

      const group = new fabric.Group([shape, label], {
        left: node.left,
        top: node.top,
        hasBorders: true,
        hasControls: true,
        cornerColor: '#4cc9f0',
        borderColor: '#4cc9f0'
      });
      group.data = { kind: 'node', nodeId: node.id };
      node.ref = group;
      nodes.push(node);
      canvas.value.add(group);
      canvas.value.setActiveObject(group);
      canvas.value.requestRenderAll();
      emitModel();
    };

    const centerOf = (nodeId) => {
      const n = nodes.find(n => n.id === nodeId);
      if (!n?.ref) return { x: 0, y: 0 };
      const c = n.ref.getCenterPoint();
      return { x: c.x, y: c.y };
    };

    const edgeAngle = (from, to) => Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;

    const addEdge = (fromId, toId) => {
      if (fromId === toId) return;
      const exists = edges.find(e => e.from === fromId && e.to === toId);
      if (exists) return;
      const from = centerOf(fromId);
      const to = centerOf(toId);
      const line = new fabric.Line([from.x, from.y, to.x, to.y], {
        stroke: '#f59e0b',
        strokeWidth: 3,
        selectable: false,
        evented: false
      });
      const arrow = new fabric.Triangle({
        width: 12,
        height: 12,
        fill: '#f59e0b',
        left: to.x,
        top: to.y,
        originX: 'center',
        originY: 'center',
        selectable: false,
        evented: false,
        angle: edgeAngle(from, to) + 90
      });
      const edge = { id: genId('edge'), from: fromId, to: toId, line, arrow };
      edges.push(edge);
      canvas.value.add(line);
      canvas.value.add(arrow);
      // 将连线尽量置于较低层，使用对象自身的 moveTo 以适配 fabric v6
      if (typeof line.moveTo === 'function') line.moveTo(0);
      if (typeof arrow.moveTo === 'function') arrow.moveTo(1);
      canvas.value.requestRenderAll();
      emitModel();
    };

    const updateEdgesFor = (nodeId) => {
      const cMap = centerOf(nodeId);
      edges.forEach(e => {
        if (e.from !== nodeId && e.to !== nodeId) return;
        const from = centerOf(e.from);
        const to = centerOf(e.to);
        e.line.set({ x1: from.x, y1: from.y, x2: to.x, y2: to.y });
        e.arrow.set({ left: to.x, top: to.y, angle: edgeAngle(from, to) + 90 });
        e.line.setCoords();
        e.arrow.setCoords();
      });
      canvas.value.requestRenderAll();
      emitModel();
    };

    const deleteSelected = () => {
      const active = canvas.value.getActiveObject();
      if (!active) return;
      if (active.data?.kind === 'node') {
        const id = active.data.nodeId;
        // remove edges
        const toRemove = edges.filter(e => e.from === id || e.to === id);
        toRemove.forEach(e => {
          canvas.value.remove(e.line);
          canvas.value.remove(e.arrow);
        });
        toRemove.forEach(e => edges.splice(edges.indexOf(e), 1));
        // remove node
        const idx = nodes.findIndex(n => n.id === id);
        if (idx >= 0) nodes.splice(idx, 1);
        canvas.value.remove(active);
      }
      canvas.value.discardActiveObject();
      canvas.value.requestRenderAll();
      emitModel();
    };

    const resetView = () => {
      canvas.value.setZoom(1);
      canvas.value.absolutePan({ x: 0, y: 0 });
      canvas.value.requestRenderAll();
    };

    const toggleConnect = () => {
      mode.value = mode.value === 'connect' ? 'select' : 'connect';
      connectFrom.value = null;
    };

    const emitModel = () => {
      if (isHydrating.value) return;
      const plainNodes = nodes.map(n => ({
        id: n.id,
        type: n.type,
        text: n.ref ? n.ref._objects?.[1]?.text || n.text : n.text,
        left: Math.round((n.ref?.left ?? n.left) * 100) / 100,
        top: Math.round((n.ref?.top ?? n.top) * 100) / 100
      }));
      const plainEdges = edges.map(e => ({ id: e.id, from: e.from, to: e.to }));
      emit('update:modelValue', { kind: 'flow', nodes: plainNodes, edges: plainEdges });
    };

    const hydrate = () => {
      const presetNodes = Array.isArray(props.modelValue?.nodes) && props.modelValue.nodes.length
        ? props.modelValue.nodes
        : [{ id: genId('node'), type: 'rect', text: '开始', left: 160, top: 120 }, { id: genId('node'), type: 'diamond', text: '判断', left: 360, top: 220 }];
      const presetEdges = Array.isArray(props.modelValue?.edges) ? props.modelValue.edges : [];
      presetNodes.forEach(n => addNode(n.type, n));
      presetEdges.forEach(e => addEdge(e.from, e.to));
    };

    const handleDblClick = (target) => {
      if (target?.data?.kind !== 'node') return;
      const node = nodes.find(n => n.id === target.data.nodeId);
      if (!node) return;
      const label = target._objects?.find(o => o.type === 'textbox');
      const current = label?.text || node.text;
      const next = window.prompt('编辑节点文字', current || '');
      if (next !== null) {
        label.text = next;
        node.text = next;
        target.dirty = true;
        canvas.value.requestRenderAll();
        emitModel();
      }
    };

    const bindEvents = () => {
      canvas.value.on('mouse:down', (opt) => {
        const t = opt.target;
        if (mode.value === 'connect' && t?.data?.kind === 'node') {
          if (!connectFrom.value) {
            connectFrom.value = t.data.nodeId;
          } else {
            addEdge(connectFrom.value, t.data.nodeId);
            connectFrom.value = null;
          }
        }
      });

      canvas.value.on('mouse:dblclick', (opt) => handleDblClick(opt.target));

      canvas.value.on('object:modified', (opt) => {
        const t = opt.target;
        if (t?.data?.kind === 'node') {
          const node = nodes.find(n => n.id === t.data.nodeId);
          if (node) {
            node.left = t.left;
            node.top = t.top;
            updateEdgesFor(node.id);
          }
        }
      });
    };

    const calcHeight = () => Math.max(640, Math.min(960, window.innerHeight - 140));
    const calcWidth = () => {
      const parent = canvasRef.value?.parentElement;
      const base = parent ? parent.clientWidth : 1200;
      return Math.max(base, 1300);
    };

    onMounted(() => {
      canvas.value = new fabric.Canvas(canvasRef.value, {
        backgroundColor: '#0b1222',
        selection: true
      });
      canvas.value.setHeight(calcHeight());
      canvas.value.setWidth(calcWidth());
      bindEvents();
      isHydrating.value = true;
      hydrate();
      isHydrating.value = false;
    });

    onBeforeUnmount(() => {
      canvas.value?.dispose();
    });

    watch(
      () => props.modelValue,
      () => {
        if (!canvas.value) return;
        isHydrating.value = true;
        canvas.value.clear();
        nodes.splice(0, nodes.length);
        edges.splice(0, edges.length);
        hydrate();
        isHydrating.value = false;
      }
    );

    return { canvasRef, mode, addNode, deleteSelected, resetView, toggleConnect };
  }
};
</script>

<style scoped>
.flow-wrap { display: grid; gap: 10px; }
.toolbar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.flow-board { width: 100%; border: 1px solid var(--border); border-radius: 12px; }
</style>
