<template>
  <div class="notes-card glass-card">
    <div class="list-head">
      <div>
        <p class="eyebrow">笔记列表</p>
        <h3>所有笔记</h3>
      </div>
      <el-select
        v-model="typeId"
        placeholder="按类型筛选"
        @change="onTypeChange"
        @clear="handleClear"
        clearable
        size="small"
        style="width:180px;"
      >
        <el-option label="全部" value=""></el-option>
        <el-option v-for="type in types" :key="type.id" :label="type.name" :value="String(type.id)" />
      </el-select>
    </div>

    <el-table :data="notes" style="width:100%">
      <el-table-column prop="title" label="标题" />
      <el-table-column prop="description" label="描述" width="200" show-overflow-tooltip />
      <el-table-column prop="type_name" label="类型" width="160" />
      <el-table-column label="收藏" width="140">
        <template #default="scope">
          <el-button size="small" type="success" plain @click="toggleFavorite(scope.row)">
            {{ scope.row.is_favorite ? '已收藏' : '收藏' }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button size="small" plain @click="goDetail(scope.row.id)">编辑</el-button>
          <el-button type="danger" size="small" plain @click="deleteNote(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import api from '../../APIserver/api.js';

export default {
  data() {
    return {
      notes: [],
      typeId: '', // 当前筛选类型
      types: []     // 笔记类型列表
    };
  },
  async created() {
    await this.loadTypes();
    await this.loadNotes();
  },
  methods: {
    // 获取笔记类型
    async loadTypes() {
      const token = localStorage.getItem('token');
      const res = await api.get('/notes/types', {
        headers: { Authorization: 'Bearer ' + token }
      });
      this.types = res.data;
    },

    goDetail(id) {
      this.$router.push(`/notes/${id}`);
    },

    // 获取笔记列表，可按 typeId 筛选
    async loadNotes() {
      const token = localStorage.getItem('token');
      const params = {};
      if (this.typeId !== '' && this.typeId !== null && this.typeId !== undefined) {
        params.typeId = Number(this.typeId);
      }

      const res = await api.get('/notes', {
        params,
        headers: { Authorization: 'Bearer ' + token }
      });
      this.notes = res.data;
    },

    onTypeChange() {
      this.loadNotes();
    },

    handleClear() {
      this.typeId = '';
      this.loadNotes();
    },

    // 收藏/取消收藏
    async toggleFavorite(note) {
      const token = localStorage.getItem('token');
      const res = await api.patch(`/notes/${note.id}/favorite`, {}, {
        headers: { Authorization: 'Bearer ' + token }
      });
      note.is_favorite = res.data.is_favorite;
    },

    // 删除笔记
    async deleteNote(id) {
      const token = localStorage.getItem('token');
      await api.delete(`/notes/${id}`, { headers: { Authorization: 'Bearer ' + token } });
      this.loadNotes();
    }
  }
};
</script>

<style scoped>
.notes-card {
  padding: 18px;
  border-radius: 18px;
}

.list-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

h3 { margin: 4px 0 0; }

@media (max-width: 720px) {
  .list-head { flex-direction: column; align-items: flex-start; gap: 10px; }
}
</style>
