<template>
  <div class="page-shell">
    <div class="detail-layout">
      <header class="detail-head glass-card">
        <div>
          <p class="eyebrow">笔记编辑</p>
          <h2>{{ note.title || '未命名笔记' }}</h2>
          <p class="muted">类型：{{ currentTypeName }} · 支持 PPT / 流程表 / 画布 / 文档 / 表格</p>
        </div>
        <div class="head-actions">
          <el-button plain size="small" @click="$router.back()">返回</el-button>
          <el-button type="primary" size="small" @click="saveNote" :loading="saving">保存</el-button>
        </div>
      </header>

      <section class="glass-card editor-card" v-if="ready">
        <NoteEditor
          :note="note"
          :types="types"
          @update:title="val => (note.title = val)"
          @update:type="val => (note.type_id = val)"
          @update:content="val => (note.content = val)"
        />
      </section>
    </div>
  </div>
</template>

<script>
import NoteEditor from '../reusables/NoteEditor.vue';
import api from '../APIserver/api.js';

export default {
  name: 'NoteDetailView',
  components: { NoteEditor },
  data() {
    return {
      note: {
        id: null,
        title: '',
        type_id: null,
        content: {}
      },
      types: [],
      saving: false,
      ready: false
    };
  },
  computed: {
    currentTypeName() {
      const match = this.types.find(t => t.id === this.note.type_id);
      return match ? match.name : '未设置';
    }
  },
  async created() {
    await Promise.all([this.loadTypes(), this.loadNote()]);
    this.ready = true;
  },
  methods: {
    async loadNote() {
      const id = this.$route.params.id;
      const res = await api.get(`/notes/${id}`);
      this.note = res.data;
    },
    async loadTypes() {
      const res = await api.get('/notes/types');
      this.types = res.data;
    },
    async saveNote() {
      if (!this.note.title || !this.note.type_id) {
        this.$message.warning('标题和类型不能为空');
        return;
      }
      this.saving = true;
      try {
        await api.put(`/notes/${this.note.id}`, {
          title: this.note.title,
          type_id: this.note.type_id,
          content: this.note.content
        });
        this.$message.success('已保存');
      } catch (err) {
        this.$message.error(err.response?.data?.msg || '保存失败');
      } finally {
        this.saving = false;
      }
    }
  }
};
</script>

<style scoped>
.detail-layout {
  max-width: 1080px;
  margin: 0 auto;
  padding: 32px 18px;
  display: grid;
  gap: 16px;
}

.detail-head {
  padding: 18px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.head-actions { display: flex; gap: 8px; }

.editor-card { padding: 18px; }

@media (max-width: 768px) {
  .detail-head { flex-direction: column; align-items: flex-start; gap: 12px; }
  .head-actions { width: 100%; justify-content: flex-end; }
}
</style>
