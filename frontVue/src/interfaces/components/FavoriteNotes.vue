<template>
  <div>
    <h2>收藏笔记</h2>
    <el-card v-for="i in 2" :key="i" style="margin-bottom:10px;">
      <h3>收藏笔记标题 {{ i }}</h3>
    </el-card>
  </div>
</template>

<script>
export default {
  name: "FavoriteNotes"
};
</script>
