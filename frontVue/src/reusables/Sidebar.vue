<template>
  <el-aside width="200px" class="sidebar">
    <el-menu :default-active="String(selectedTypeId)" @select="onTypeSelect" background-color="#ffffff" text-color="#333" active-text-color="#409EFF">
  <el-menu-item :index="null">
    <el-icon><House /></el-icon> 全部
  </el-menu-item>
  <el-menu-item v-for="type in types" :key="type.id" :index="String(type.id)">
    <el-icon><Document /></el-icon> {{ type.name }}
  </el-menu-item>
</el-menu>

  </el-aside>
</template>

<script>
export default {
  name: "Sidebar"
};
</script>

<style scoped>
.sidebar {
  background-color: #f5f7fa;
  height: 100vh;
}
</style>
