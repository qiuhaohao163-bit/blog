// 示例1：使用async/await语法获取data
const getCategoryData = async () => {
  try {
    const res = await Cation();
    console.log(res.data); // 这里可以正确获取到data
    return res.data;
  } catch (error) {
    console.error('获取分类数据失败:', error);
    return null;
  }
};

// 调用函数
getCategoryData();

// 示例2：使用.then()链式调用获取data
Cation()
  .then(res => {
    console.log(res.data); // 这里可以正确获取到data
    return res.data;
  })
  .catch(error => {
    console.error('获取分类数据失败:', error);
  });

// 错误示例：直接调用不会获取到data
const res = Cation();
console.log(res); // 这里会输出Promise对象，而不是数据
console.log(res.data); // 这里会输出undefined，因为Promise还未 resolved
