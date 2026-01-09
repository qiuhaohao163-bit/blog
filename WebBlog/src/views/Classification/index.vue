<script setup>
import { ref, onMounted } from 'vue';
import { Cation } from '@/api/index.api';
import { useRouter } from 'vue-router';

const router = useRouter();
// 分类详情列表
const categorylist = ref([]);
// 跟踪展开的父分类状态，使用对象映射提高可靠性
const expandedCategories = ref({});

// 获取分类数据
onMounted(async () => {
    try {
        const res = await Cation();
        if (res.data.code === 200) {
            console.log('分类数据:', res.data.data);
            categorylist.value = res.data.data;
        } else {
            console.error('获取分类数据失败，状态码:', res.data.code);
        }
    } catch (error) {
        console.error('获取分类数据失败:', error);
    }
});

// 点击分类项跳转
const handleCategoryClick = (categoryId, categoryName) => {
    console.log('点击分类:', categoryName, 'ID:', categoryId);
    // 这里可以根据分类ID跳转到对应的文章列表页面
    // 例如：router.push({ path: `/category/${categoryId}`, query: { name: categoryName } });
    router.push('/featured'); // 暂时跳转到精选页面，后续可以扩展为跳转到对应分类的文章列表
};

// 展开分类（同时关闭其他分类）
const expandCategory = (categoryKey) => {
    // 先关闭所有分类
    Object.keys(expandedCategories.value).forEach(key => {
        expandedCategories.value[key] = false;
    });
    // 再展开当前分类
    expandedCategories.value[categoryKey] = true;
};

// 折叠分类
const collapseCategory = (categoryKey) => {
    expandedCategories.value[categoryKey] = false;
};

// 检查分类是否展开
const isExpanded = (categoryKey) => {
    return !!expandedCategories.value[categoryKey];
};
</script>

<template>
    <div class="classification-container">
        <div class="classification-header">
            <h2>文章分类</h2>
            <p class="subtitle">探索不同类别的优质内容</p>
        </div>
        <div class="classification-content">
            <div 
                v-for="(item, index) in categorylist" 
                :key="`category-${item.id}`"
                class="category-group"
                @mouseenter="expandCategory(`category-${item.id}`)"
                @mouseleave="collapseCategory(`category-${item.id}`)"
            >
                <h3 class="category-title" :class="{ 'expanded': isExpanded(`category-${item.id}`) }">{{ item.name }}</h3>
                <div 
                    class="subcategory-list"
                    :class="{ 'expanded': isExpanded(`category-${item.id}`) }"
                >
                    <div 
                        v-for="(value, subIndex) in item.son" 
                        :key="`subcategory-${value.id || subIndex}`"
                        class="subcategory-item"
                        @click="handleCategoryClick(value.id, value.name)"
                    >
                        <span class="subcategory-name">{{ value.name }}</span>
                        <span class="subcategory-count">0</span> <!-- 这里可以显示该分类下的文章数量 -->
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.classification-container {
    padding: 20px;
    background-color: #fafafa;
    min-height: 100%;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.classification-header {
    text-align: center;
    margin-bottom: 30px;
    padding-bottom: 20px;
    border-bottom: 2px solid #42b983;
}

.classification-header h2 {
    margin: 0;
    color: #333;
    font-size: 24px;
    font-weight: bold;
}

.classification-header .subtitle {
    margin: 8px 0 0;
    color: #666;
    font-size: 14px;
}

.classification-content {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 30px;
    align-items: start;
}

.category-group {
    background-color: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;
    overflow: visible;
    position: relative;
    z-index: 1;
}

.category-group:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
    z-index: 200;
}

.category-title {
    margin: 0 0 15px;
    color: #42b983;
    font-size: 16px;
    font-weight: bold;
    padding-bottom: 8px;
    border-bottom: 1px solid #e8e8e8;
    cursor: pointer;
    position: relative;
    transition: all 0.2s ease;
}

.category-title::after {
    content: '▼';
    position: absolute;
    right: 0;
    top: 0;
    font-size: 12px;
    color: #999;
    transition: transform 0.2s ease;
}

.category-title.expanded::after {
    transform: rotate(180deg);
    color: #42b983;
}

.subcategory-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-height: 0;
    overflow: hidden;
    opacity: 0;
    transition: all 0.3s ease;
    position: absolute;
    left: 0;
    right: 0;
    top: calc(100% + 5px);
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    z-index: 100;
    padding: 0 20px;
}

.subcategory-list.expanded {
    max-height: 600px;
    opacity: 1;
    padding: 15px 20px;
}

.subcategory-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 12px;
    color: #666;
    font-size: 14px;
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.2s ease;
    background-color: #f9f9f9;
    z-index: 999;
}

.subcategory-item:hover {
    background-color: #f0f9ff;
    color: #42b983;
    transform: translateX(4px);
}

.subcategory-name {
    flex: 1;
}

.subcategory-count {
    background-color: #e8f5e8;
    color: #42b983;
    font-size: 12px;
    padding: 2px 8px;
    border-radius: 10px;
    font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
    .classification-content {
        grid-template-columns: 1fr;
        gap: 20px;
    }
    
    .classification-container {
        padding: 15px;
    }
    
    .classification-header h2 {
        font-size: 20px;
    }
}
</style>