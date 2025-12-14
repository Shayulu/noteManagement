<template>
  <div class="new-note-card glass-card">
    <div class="section-title" style="margin-bottom:12px;">新建笔记</div>
    <el-form :model="form" label-position="top" class="note-form">
      <div class="form-grid">
        <el-form-item label="标题">
          <el-input v-model="form.title" placeholder="请输入标题" clearable />
        </el-form-item>
        <el-form-item label="笔记类型">
          <el-select v-model="form.type_id" placeholder="请选择类型" clearable>
            <el-option
              v-for="type in types"
              :key="type.id"
              :label="type.name"
              :value="type.id"
            />
          </el-select>
        </el-form-item>
      </div>

      <el-form-item label="内容">
        <el-input
          type="textarea"
          :rows="4"
          v-model="form.contentText"
          placeholder="请输入内容（支持文本保存）"
        />
      </el-form-item>

      <div class="form-actions">
        <el-button type="primary" size="large" @click="createNote">创建笔记</el-button>
        <el-button size="large" plain @click="resetForm">重置</el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import api from '../../APIserver/api.js';

export default {
  name: 'NewNote',
  props: {
    refreshList: {
      type: Function,
      required: true // 父组件传入刷新笔记列表的方法
    }
  },
  data() {
    return {
      form: {
        title: '',
        type_id: null,
        contentText: ''
      },
      types: []
    };
  },
  async created() {
    await this.loadTypes();
  },
  methods: {
    async loadTypes() {
      const token = localStorage.getItem('token');
      const res = await api.get('/notes/types', {
        headers: { Authorization: 'Bearer ' + token }
      });
      this.types = res.data;
    },
    async createNote() {
      if (!this.form.title || !this.form.type_id) {
        this.$message.warning('标题和类型不能为空');
        return;
      }

      // 构造 content JSON，前端占位
      const content = {
        text: this.form.contentText || '',
        createdAt: new Date().toISOString()
      };

      const token = localStorage.getItem('token');
      try {
        await api.post(
          '/notes',
          {
            title: this.form.title,
            type_id: this.form.type_id,
            content: content
          },
          { headers: { Authorization: 'Bearer ' + token } }
        );

        this.$message.success('笔记创建成功');
        // 清空表单
        this.resetForm();
        // 调用父组件方法刷新列表
        this.refreshList();
      } catch (err) {
        this.$message.error(err.response?.data?.msg || '创建失败');
      }
    },
    resetForm() {
      this.form.title = '';
      this.form.type_id = null;
      this.form.contentText = '';
    }
  }
};
</script>

<style scoped>
.new-note-card {
  padding: 18px;
  border-radius: 18px;
}

.note-form { display: grid; gap: 12px; }

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 12px;
}

.form-actions {
  display: flex;
  gap: 10px;
}

@media (max-width: 720px) {
  .form-actions { flex-direction: column; }
}
</style>
