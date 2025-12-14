<template>
  <div class="page-shell login-shell">
    <div class="login-grid">
      <section class="hero glass-card">
        <p class="eyebrow">NoteFlow · 云端笔记</p>
        <h1>组织、记录、分享<br />让思考更流畅</h1>
        <p class="muted">安全的多人协作笔记，支持类型管理、收藏与后台管理，随时随地同步。</p>
        <div class="hero-stats">
          <div>
            <div class="stat-number">99.9%</div>
            <div class="muted">可用性</div>
          </div>
          <div>
            <div class="stat-number">3x</div>
            <div class="muted">效率提升</div>
          </div>
          <div>
            <div class="stat-number">AES-256</div>
            <div class="muted">加密传输</div>
          </div>
        </div>
      </section>

      <section class="form-card el-card">
        <div class="form-head">
          <div>
            <p class="eyebrow">欢迎回来</p>
            <h2>登录笔记空间</h2>
          </div>
          <el-tag type="success" effect="dark">安全登录</el-tag>
        </div>
        <el-form :model="form" label-position="top" @keyup.enter.native="login">
          <el-form-item label="用户名">
            <el-input v-model="form.username" placeholder="请输入用户名" clearable />
          </el-form-item>
          <el-form-item label="密码">
            <el-input type="password" v-model="form.password" placeholder="请输入密码" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" style="width:100%" size="large" @click="login">立即登录</el-button>
          </el-form-item>
        </el-form>
        <p class="muted helper">首次登录请使用管理员创建的账号。</p>
        <div class="switch-link">
          <span class="muted">还没有账号？</span>
          <router-link to="/register">去注册</router-link>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import api from '../APIserver/api.js';

export default {
  name: 'LoginView',
  data() {
    return {
      form: {
        username: '',
        password: ''
      }
    };
  },
  methods: {
    async login() {
      if (!this.form.username || !this.form.password) {
        this.$message.warning('用户名和密码不能为空');
        return;
      }
      try {
        const res = await api.post('/auth/login', {
          username: this.form.username,
          password: this.form.password
        });
        // 存 token
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('role', res.data.role);
        this.$message.success('登录成功');
        if (res.data.role === 'admin') {
          this.$router.push('/admin');
        } else {
          this.$router.push('/dashboard');
        }
      } catch (err) {
        this.$message.error(err.response?.data?.msg || '登录失败');
      }
    }
  }
};
</script>

<style scoped>
.login-shell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
}

.login-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 32px;
  width: min(1100px, 100%);
}

.hero {
  padding: 32px;
  border-radius: 18px;
  color: #e6ecf5;
}

.eyebrow {
  font-size: 12px;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--muted);
  margin: 0 0 8px;
}

h1 {
  font-size: 36px;
  margin: 0 0 12px;
  line-height: 1.2;
}

h2 { margin: 0; }

.hero-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-top: 24px;
}

.stat-number {
  font-size: 22px;
  font-weight: 700;
}

.form-card {
  padding: 28px;
  border-radius: 18px;
}

.form-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.helper { margin-top: 8px; }

.switch-link {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
}

@media (max-width: 960px) {
  .login-shell { padding: 24px; }
  .login-grid {
    grid-template-columns: 1fr;
  }
}
</style>
