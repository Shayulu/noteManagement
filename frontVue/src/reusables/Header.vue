<template>
  <el-header style="display:flex; justify-content:space-between; align-items:center; background: linear-gradient(90deg,#409EFF,#66b1ff); color:white; padding:0 20px;">
  <div style="font-size:20px; font-weight:bold;">📝 笔记管理系统</div>
  <el-button type="danger" size="small" @click="logout" style="border-radius:12px;">退出</el-button>
</el-header>

</template>

<script>
export default {
  name: "Header"
};
</script>

<style scoped>
.header {
  background-color: #409EFF;
  color: white;
  padding: 0 20px;
}
</style>
