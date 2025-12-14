<template>
  <div class="page-shell login-shell">
    <div class="login-grid">
      <section class="hero glass-card">
        <p class="eyebrow">NoteFlow · 云端笔记</p>
        <h1>创建你的账户<br />开启协同笔记</h1>
        <p class="muted">注册后可使用基础笔记功能；管理员可在后台赋予更高权限。</p>
        <div class="hero-stats">
          <div>
            <div class="stat-number">极速</div>
            <div class="muted">一键注册</div>
          </div>
          <div>
            <div class="stat-number">安全</div>
            <div class="muted">JWT + bcrypt</div>
          </div>
          <div>
            <div class="stat-number">同步</div>
            <div class="muted">多端访问</div>
          </div>
        </div>
      </section>

      <section class="form-card el-card">
        <div class="form-head">
          <div>
            <p class="eyebrow">欢迎加入</p>
            <h2>注册新账号</h2>
          </div>
          <el-tag type="info" effect="dark">免费使用</el-tag>
        </div>
        <el-form :model="form" label-position="top" @keyup.enter.native="register">
          <el-form-item label="用户名">
            <el-input v-model="form.username" placeholder="请输入用户名" clearable />
          </el-form-item>
          <el-form-item label="邮箱">
            <el-input v-model="form.email" placeholder="可选，便于找回" clearable />
          </el-form-item>
          <el-form-item label="密码">
            <el-input type="password" v-model="form.password" placeholder="请输入密码" show-password />
          </el-form-item>
          <el-form-item label="确认密码">
            <el-input type="password" v-model="form.confirm" placeholder="请再次输入密码" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" style="width:100%" size="large" @click="register">注册</el-button>
          </el-form-item>
        </el-form>
        <div class="switch-link">
          <span class="muted">已有账号？</span>
          <router-link to="/">返回登录</router-link>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import api from '../APIserver/api.js';

export default {
  name: 'RegisterView',
  data() {
    return {
      form: {
        username: '',
        email: '',
        password: '',
        confirm: ''
      }
    };
  },
  methods: {
    async register() {
      if (!this.form.username || !this.form.password) {
        this.$message.warning('用户名和密码不能为空');
        return;
      }
      if (this.form.password !== this.form.confirm) {
        this.$message.warning('两次输入的密码不一致');
        return;
      }
      try {
        await api.post('/auth/register', {
          username: this.form.username,
          password: this.form.password,
          email: this.form.email
        });
        this.$message.success('注册成功，请登录');
        this.$router.push('/');
      } catch (err) {
        this.$message.error(err.response?.data?.msg || '注册失败');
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
  font-size: 32px;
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
  font-size: 20px;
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

.switch-link {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
}

@media (max-width: 960px) {
  .login-shell { padding: 24px; }
  .login-grid { grid-template-columns: 1fr; }
}
</style>
