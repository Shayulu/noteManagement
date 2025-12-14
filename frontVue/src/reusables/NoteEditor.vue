<template>
	<div class="editor-shell">
		<div class="form-grid">
			<el-form label-position="top" class="meta-form">
				<el-form-item label="标题">
					<el-input v-model="local.title" placeholder="请输入标题" @input="emitTitle" />
				</el-form-item>
				<el-form-item label="类型">
					<el-select v-model="local.type_id" placeholder="选择类型" @change="emitType">
						<el-option v-for="t in types" :key="t.id" :label="t.name" :value="t.id" />
					</el-select>
				</el-form-item>
			</el-form>

			<div class="type-chip">当前编辑器：{{ editorLabel }}</div>
		</div>

		<div class="editor-body">
			<component
				:is="currentEditor"
				:modelValue="local.content"
				@update:modelValue="onContentUpdate"
			/>
		</div>
	</div>
</template>

<script>
import PptEditor from './editors/PptEditorReveal.vue';
import DocEditor from './editors/DocEditorTipTap.vue';
import SheetEditor from './editors/SheetEditorLuckysheet.vue';
import CanvasEditor from './editors/CanvasEditorFabric.vue';
import FlowEditor from './editors/FlowEditorFabric.vue';
import MixedEditor from './editors/MixedEditor.vue';

const docTemplate = () => ({ kind: 'doc', text: '' });
const sheetTemplate = () => ({ kind: 'sheet', sheets: [] });
const canvasTemplate = () => ({ kind: 'canvas', json: null });
const flowTemplate = () => ({ kind: 'flow', nodes: [], edges: [] });
const pptTemplate = () => ({ kind: 'ppt', slides: [] });
const mixedTemplate = () => ({
	kind: 'mixed',
	active: 'doc',
	doc: docTemplate(),
	sheet: sheetTemplate(),
	canvas: canvasTemplate(),
	flow: flowTemplate(),
	ppt: pptTemplate()
});

export default {
	name: 'NoteEditor',
	components: { PptEditor, DocEditor, SheetEditor, CanvasEditor, FlowEditor, MixedEditor },
	props: {
		note: { type: Object, required: true },
		types: { type: Array, required: true }
	},
	emits: ['update:title', 'update:type', 'update:content'],
	data() {
		return {
			local: {
				title: this.note.title,
				type_id: this.note.type_id,
				content: this.normalizeContent(this.note.content, this.note.type_id)
			}
		};
	},
	watch: {
		note: {
			deep: true,
			handler(val) {
				const normalized = this.normalizeContent(val.content, val.type_id);
				const sameTitle = val.title === this.local.title;
				const sameType = val.type_id === this.local.type_id;
				const sameContent = JSON.stringify(normalized) === JSON.stringify(this.local.content);
				if (sameTitle && sameType && sameContent) return; // 避免重复回写触发递归
				this.local = {
					title: val.title,
					type_id: val.type_id,
					content: normalized
				};
			}
		},
		'local.title'(val) { this.emitTitle(val); },
		'local.type_id'(val) {
			this.emitType(val);
			this.local.content = this.normalizeContent(this.local.content, val);
			this.emitContent(this.local.content);
		}
	},
	computed: {
		currentEditor() {
			const kind = this.detectKind(this.local.type_id);
			switch (kind) {
				case 'mixed': return MixedEditor;
				case 'ppt': return PptEditor;
				case 'sheet': return SheetEditor;
				case 'flow': return FlowEditor;
				case 'canvas': return CanvasEditor;
				default: return DocEditor;
			}
		},
		editorLabel() {
			const map = { ppt: 'PPT 幻灯片', sheet: '表格', flow: '流程图', canvas: '画布 / 白板', mixed: '混合（多编辑器）', doc: '文档' };
			return map[this.detectKind(this.local.type_id)] || '文档';
		}
	},
	methods: {
		emitTitle() { this.$emit('update:title', this.local.title); },
		emitType() { this.$emit('update:type', this.local.type_id); },
		emitContent(val) { this.$emit('update:content', val); },

		onContentUpdate(val) {
			this.local.content = val;
			this.emitContent(val);
		},

		detectKind(typeId) {
			const type = this.types.find(t => t.id === typeId);
			if (!type) return 'doc';
			const name = (type.name || '').toLowerCase();
			if (name.includes('混合') || name.includes('mix')) return 'mixed';
			if (name.includes('ppt') || name.includes('幻灯')) return 'ppt';
			if (name.includes('表格') || name.includes('sheet') || name.includes('table') || name.includes('excel')) return 'sheet';
			if (name.includes('流程') || name.includes('flow')) return 'flow';
			if (name.includes('画布') || name.includes('canvas') || name.includes('white') || name.includes('绘图')) return 'canvas';
			return 'doc';
		},

		normalizeContent(content, typeId) {
			const kind = this.detectKind(typeId);
			const safe = content && typeof content === 'object' ? content : {};
			switch (kind) {
				case 'mixed':
					return {
						...mixedTemplate(),
						...safe,
						kind: 'mixed',
						doc: { ...docTemplate(), ...(safe.doc || {}) },
						sheet: { ...sheetTemplate(), ...(safe.sheet || {}) },
						canvas: { ...canvasTemplate(), ...(safe.canvas || {}) },
						flow: { ...flowTemplate(), ...(safe.flow || {}) },
						ppt: { ...pptTemplate(), ...(safe.ppt || {}) },
						active: safe.active || 'doc'
					};
				case 'ppt':
					return { ...pptTemplate(), ...safe, kind: 'ppt' };
				case 'sheet':
					return { ...sheetTemplate(), ...safe, kind: 'sheet' };
				case 'flow':
					return { ...flowTemplate(), ...safe, kind: 'flow' };
				case 'canvas':
					return { ...canvasTemplate(), ...safe, kind: 'canvas' };
				default:
					return { ...docTemplate(), ...safe, kind: 'doc' };
			}
		}
	}
};
</script>

<style scoped>
.editor-shell { display: grid; gap: 14px; }
.form-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 12px; }
.meta-form { background: rgba(255,255,255,0.02); padding: 10px; border-radius: 12px; border: 1px solid var(--border); }
.type-chip { align-self: center; justify-self: end; padding: 10px 14px; border-radius: 12px; background: rgba(76,201,240,0.12); color: #e6ecf5; }
.editor-body { border: 1px solid var(--border); border-radius: 16px; padding: 16px; background: rgba(255,255,255,0.03); }

@media (max-width: 960px) {
	.form-grid { grid-template-columns: 1fr; }
}
</style>
