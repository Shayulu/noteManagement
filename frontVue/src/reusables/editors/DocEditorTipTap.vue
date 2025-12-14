<template>
  <div class="doc-editor">
    <div class="toolbar">
      <el-button size="small" @click="cmd('toggleBold')" :type="isActive('bold') ? 'primary' : ''">粗体</el-button>
      <el-button size="small" @click="cmd('toggleItalic')" :type="isActive('italic') ? 'primary' : ''">斜体</el-button>
      <el-button size="small" @click="cmd('toggleStrike')" :type="isActive('strike') ? 'primary' : ''">删除线</el-button>
      <el-button size="small" @click="cmd('toggleBulletList')" :type="isActive('bulletList') ? 'primary' : ''">无序列表</el-button>
      <el-button size="small" @click="cmd('toggleOrderedList')" :type="isActive('orderedList') ? 'primary' : ''">有序列表</el-button>
      <el-button size="small" @click="cmd('toggleCodeBlock')" :type="isActive('codeBlock') ? 'primary' : ''">代码块</el-button>
    </div>
    <EditorContent :editor="editor" class="editor-pane" />
  </div>
</template>

<script>
import { EditorContent, useEditor } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';

export default {
  name: 'DocEditorTipTap',
  components: { EditorContent },
  props: {
    modelValue: { type: Object, required: true }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const editor = useEditor({
      extensions: [StarterKit],
      content: props.modelValue?.text || '',
      onUpdate({ editor }) {
        emit('update:modelValue', { ...props.modelValue, text: editor.getHTML(), kind: 'doc' });
      }
    });
    return { editor };
  },
  methods: {
    cmd(action) {
      if (!this.editor) return;
      const chain = this.editor.chain().focus();
      if (chain[action]) chain[action]().run();
    },
    isActive(name) {
      return this.editor ? this.editor.isActive(name) : false;
    }
  },
  watch: {
    modelValue: {
      deep: true,
      handler(val) {
        if (this.editor && val?.text !== this.editor.getHTML()) {
          this.editor.commands.setContent(val.text || '', false);
        }
      }
    }
  },
  beforeUnmount() {
    this.editor?.destroy();
  }
};
</script>

<style scoped>
.doc-editor { display: grid; gap: 10px; }
.toolbar { display: flex; flex-wrap: wrap; gap: 8px; }
.editor-pane {
  min-height: 320px;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
}
.editor-pane :deep(p) { margin: 6px 0; }
</style>
