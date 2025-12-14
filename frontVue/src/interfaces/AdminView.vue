<template>
  <div class="page-shell">
    <el-container style="height:100vh;">
      <el-header class="top-bar">
        <div class="brand">
          <div class="brand-mark">NF</div>
          <div>
            <div class="brand-title">管理后台</div>
            <div class="muted">用户与类型配置中心</div>
          </div>
        </div>
        <el-button type="danger" size="small" plain @click="logout">退出</el-button>
      </el-header>

      <el-container>
        <el-aside width="230px" class="aside">
          <div class="panel-head">
            <div class="section-title">管理导航</div>
          </div>
          <el-menu :default-active="activeMenu" @select="onMenuSelect" class="menu-block">
            <el-menu-item index="users"><el-icon><User /></el-icon> 用户管理</el-menu-item>
            <el-menu-item index="types"><el-icon><Collection /></el-icon> 笔记类型管理</el-menu-item>
          </el-menu>
        </el-aside>

        <el-main class="main-area">
          <div class="glass-card" v-if="activeMenu==='users'" style="padding:18px;">
            <div class="section-title" style="margin-bottom:14px;">用户管理</div>
            <el-form :inline="true" :model="newUser" class="user-form" @submit.prevent>
              <el-form-item>
                <el-input v-model="newUser.username" placeholder="用户名" clearable />
              </el-form-item>
              <el-form-item>
                <el-input v-model="newUser.email" placeholder="邮箱(可选)" clearable />
              </el-form-item>
              <el-form-item>
                <el-input v-model="newUser.password" type="password" placeholder="密码" show-password />
              </el-form-item>
              <el-form-item>
                <el-select v-model="newUser.role" placeholder="角色" style="width:120px;">
                  <el-option label="管理员" value="admin" />
                  <el-option label="普通用户" value="user" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="createUser">创建用户</el-button>
              </el-form-item>
            </el-form>

            <el-table :data="users" style="width:100%">
              <el-table-column prop="username" label="用户名" />
              <el-table-column prop="email" label="邮箱" />
              <el-table-column prop="role" label="角色" />
              <el-table-column label="操作" width="320">
                <template #default="scope">
                  <el-space>
                    <el-button
                      v-if="scope.row.role !== 'admin'"
                      type="primary"
                      size="small"
                      @click="promote(scope.row.id)"
                    >设为管理员</el-button>
                    <el-button
                      v-else
                      type="warning"
                      size="small"
                      @click="demote(scope.row.id)"
                    >撤销管理员</el-button>
                    <el-button type="danger" size="small" @click="deleteUser(scope.row.id)">删除</el-button>
                  </el-space>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="glass-card" v-if="activeMenu==='types'" style="padding:18px;">
            <div class="section-title" style="margin-bottom:12px;">笔记类型管理</div>
            <el-form :inline="true" :model="newType" class="type-form">
              <el-form-item>
                <el-input v-model="newType.name" placeholder="新增类型名称" clearable />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="addType">新增类型</el-button>
              </el-form-item>
            </el-form>

            <el-table :data="types" style="width:100%">
              <el-table-column prop="name" label="类型名称" />
              <el-table-column label="操作" width="120">
                <template #default="scope">
                  <el-button type="danger" size="small" @click="deleteType(scope.row.id)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import api from '../APIserver/api.js';
import { User, Collection } from '@element-plus/icons-vue';

export default {
  name: 'AdminView',
  components: { User, Collection },
  data() {
    return {
      activeMenu: 'users',
      users: [],
      types: [],
      newType: { name: '' },
      newUser: { username: '', email: '', password: '', role: 'admin' }
    };
  },
  async created() {
    await this.loadUsers();
    await this.loadTypes();
  },
  methods: {
    // 菜单切换
    onMenuSelect(index) {
      this.activeMenu = index;
      if (index==='users') this.loadUsers();
      if (index==='types') this.loadTypes();
    },

    // 获取用户列表
    async loadUsers() {
      const token = localStorage.getItem('token');
      try {
        const res = await api.get('/users', {
          headers: { Authorization: 'Bearer ' + token }
        });
        this.users = res.data;
      } catch (err) {
        this.$message.error('获取用户列表失败');
      }
    },

    // 创建用户/管理员
    async createUser() {
      if (!this.newUser.username || !this.newUser.password) {
        this.$message.warning('用户名和密码不能为空');
        return;
      }
      const token = localStorage.getItem('token');
      try {
        await api.post('/users', this.newUser, { headers: { Authorization: 'Bearer ' + token } });
        this.$message.success('创建成功');
        this.newUser = { username: '', email: '', password: '', role: 'admin' };
        this.loadUsers();
      } catch (err) {
        this.$message.error(err.response?.data?.msg || '创建失败');
      }
    },

    // 删除用户
    async deleteUser(id) {
      const token = localStorage.getItem('token');
      try {
        await api.delete(`/users/${id}`, { headers: { Authorization: 'Bearer ' + token } });
        this.$message.success('用户已删除');
        this.loadUsers();
      } catch (err) {
        this.$message.error(err.response?.data?.msg || '删除失败');
      }
    },

    // 获取笔记类型列表
    async loadTypes() {
      const token = localStorage.getItem('token');
      try {
        const res = await api.get('/notes/types', { headers: { Authorization: 'Bearer ' + token } });
        this.types = res.data;
      } catch (err) {
        this.$message.error('获取类型列表失败');
      }
    },

    // 新增类型
    async addType() {
      if (!this.newType.name) {
        this.$message.warning('类型名称不能为空');
        return;
      }
      const token = localStorage.getItem('token');
      try {
        await api.post('/note-types', { name: this.newType.name }, { headers: { Authorization: 'Bearer ' + token } });
        this.$message.success('新增类型成功');
        this.newType.name = '';
        this.loadTypes();
      } catch (err) {
        this.$message.error(err.response?.data?.msg || '新增失败');
      }
    },

    // 删除类型
    async deleteType(id) {
      const token = localStorage.getItem('token');
      try {
        await api.delete(`/note-types/${id}`, { headers: { Authorization: 'Bearer ' + token } });
        this.$message.success('类型已删除');
        this.loadTypes();
      } catch (err) {
        this.$message.error(err.response?.data?.msg || '删除失败');
      }
    },

    // 退出登录
    logout() {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      this.$router.push('/');
    },

    // 设为管理员
    async promote(id) {
      const token = localStorage.getItem('token');
      try {
        await api.patch(`/users/${id}/role`, { role: 'admin' }, { headers: { Authorization: 'Bearer ' + token } });
        this.$message.success('已设为管理员');
        this.loadUsers();
      } catch (err) {
        this.$message.error(err.response?.data?.msg || '操作失败');
      }
    },

    // 撤销管理员（设为普通用户）
    async demote(id) {
      const token = localStorage.getItem('token');
      try {
        await api.patch(`/users/${id}/role`, { role: 'user' }, { headers: { Authorization: 'Bearer ' + token } });
        this.$message.success('已撤销管理员');
        this.loadUsers();
      } catch (err) {
        this.$message.error(err.response?.data?.msg || '操作失败');
      }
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

.aside { padding: 18px; }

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
  display: grid;
  gap: 18px;
}

.type-form { margin-bottom: 10px; }
.user-form { margin-bottom: 12px; }

@media (max-width: 960px) {
  .main-area { padding: 16px; }
}
</style>
