<template>
  <div class="page-shell">
    <el-container style="height:100vh;">
      <el-header class="top-bar">
        <div class="brand">
          <div class="brand-mark">NF</div>
          <div>
            <div class="brand-title">NoteFlow</div>
            <div class="muted">云端笔记 · 实时同步</div>
          </div>
        </div>
        <div class="header-actions">
          <el-button type="success" size="small" @click="loadNotes">刷新</el-button>
          <el-button type="danger" size="small" plain @click="logout">退出</el-button>
        </div>
      </el-header>

      <el-container>
        <el-aside width="230px" class="aside">
          <div class="panel-head">
            <div class="section-title">分类筛选</div>
            <el-button type="primary" link size="small" @click="clearFilter">重置</el-button>
          </div>
          <el-menu :default-active="selectedTypeId" @select="onTypeSelect" class="menu-block">
            <el-menu-item index="">
              <el-icon><House /></el-icon>
              全部笔记
            </el-menu-item>
            <el-menu-item
              v-for="type in types"
              :key="type.id"
              :index="String(type.id)"
            >
              <el-icon><Document /></el-icon>
              {{ type.name }}
            </el-menu-item>
          </el-menu>
        </el-aside>

        <el-main class="main-area">
          <div class="grid">
            <NewNote class="glass-card" :refreshList="loadNotes" />
            <div class="glass-card stat-grid">
              <div>
                <p class="muted">当前分类</p>
                <div class="stat-number">{{ selectedTypeName }}</div>
              </div>
              <div>
                <p class="muted">类型数量</p>
                <div class="stat-number">{{ types.length || 0 }}</div>
              </div>
              <div>
                <p class="muted">最近操作</p>
                <div class="stat-number">刷新列表</div>
              </div>
            </div>
          </div>

          <AllNotes ref="allNotes" class="glass-card" />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import NewNote from './components/NewNote.vue';
import AllNotes from './components/AllNotes.vue';
import api from '../APIserver/api.js';
import { House, Document } from '@element-plus/icons-vue';

export default {
  name: 'DashboardView',
  components: { NewNote, AllNotes, House, Document },
  data() {
    return {
      types: [],
      selectedTypeId: ''
    };
  },
  async created() {
    await this.loadTypes();
    this.loadNotes();
  },
  methods: {
    // 获取笔记类型，用于左侧菜单
    async loadTypes() {
      const token = localStorage.getItem('token');
      try {
        const res = await api.get('/notes/types', {
          headers: { Authorization: 'Bearer ' + token }
        });
        this.types = res.data;
      } catch (err) {
        this.$message.error('获取笔记类型失败');
      }
    },

    // 选择类型
    onTypeSelect(index) {
      if (index === null || index === undefined || index === '' || index === 'null') {
        this.selectedTypeId = '';
        this.$refs.allNotes.typeId = '';
      } else {
        this.selectedTypeId = String(index);
        this.$refs.allNotes.typeId = String(index);
      }
      this.$refs.allNotes.loadNotes();
    },

    clearFilter() {
      this.onTypeSelect(null);
    },

    // 调用 AllNotes 的方法刷新列表
    loadNotes() {
      if (this.$refs.allNotes) {
        this.$refs.allNotes.loadNotes();
      }
    },

    // 退出登录
    logout() {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      this.$router.push('/');
    }
  },
  computed: {
    selectedTypeName() {
      if (!this.selectedTypeId) return '全部';
      const match = this.types.find(t => String(t.id) === this.selectedTypeId);
      return match ? match.name : '全部';
    }
  }
};
</script>

<style scoped>
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 24px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-mark {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--primary), var(--accent));
  display: grid;
  place-items: center;
  font-weight: 800;
  color: #0b1222;
  letter-spacing: 0.5px;
}

.brand-title { font-weight: 700; font-size: 18px; }

.header-actions { display: flex; gap: 8px; }

.aside {
  padding: 18px;
  backdrop-filter: blur(10px);
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.menu-block { border: none; }

.main-area {
  padding: 24px;
  overflow: auto;
}

.grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 18px;
  margin-bottom: 18px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  padding: 18px;
}

@media (max-width: 1200px) {
  .grid { grid-template-columns: 1fr; }
  .stat-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 820px) {
  .stat-grid { grid-template-columns: 1fr; }
}
</style>
