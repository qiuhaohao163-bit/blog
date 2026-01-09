<script setup>

  import HomeBody from './HomeBody.vue'
  import HomeBottom from './HomeBottom.vue'
  import HomeHead from './HomeHead.vue'
  
</script>

<template>
   <div id="home">
     <!-- 头 -->
      <HomeHead/> 
      <HomeBody/>
      <HomeBottom/>
   </div>
</template>

<style scoped>
  /* 重置基础样式 */
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  #home {
    height: 100vh;
    width: 100%;
  }
  
</style>
