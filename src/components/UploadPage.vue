<template>
  <div class="upload-page">
    <h2>请上传报表</h2>
    <input 
      ref="fileInput" 
      type="file" 
      style="display: none;" 
      @change="handleFileChange" 
      accept=".xlsx, .xls" 
    />
    <div class="actions">
      <button @click="openFileSelector">选择文件</button>
      <span v-if="fileName">{{ fileName }}</span>
      <button 
        @click="handleConfirm" 
        :disabled="isLoading || !fileName"
      >
        {{ isLoading ? '处理中...' : '确认上传' }}
      </button>
    </div>
    <div v-if="isLoading" class="loading">正在解析文件，请稍候...</div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { parseExcel, groupExcel, validateColumns } from '../utils/excelHelper';
import { useGroupStore } from '../store/groupStore';
import { REQUIRED_COLUMNS } from '../utils/config'; // 导入公共列配置

// 元素引用
const fileInput = ref<HTMLInputElement | null>(null);

// 状态管理
const fileName = ref('');
const selectedFile = ref<File | null>(null);
const isLoading = ref(false);

// 路由和存储
const router = useRouter();
const groupStore = useGroupStore();

// 打开文件选择器
const openFileSelector = () => {
  fileInput.value?.click();
};

// 处理文件选择
const handleFileChange = (e: Event) => {
  const input = e.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    selectedFile.value = input.files[0];
    fileName.value = selectedFile.value.name;
  }
};

// 核心处理逻辑（必须完整保留，不能注释）
const handleConfirm = async () => {
  // 验证：确保已选择文件
  if (!selectedFile.value) {
    alert('请先选择Excel文件！');
    return;
  }

  isLoading.value = true;
  try {
    // 1. 解析Excel文件
    const excelData = await parseExcel(selectedFile.value);
    
    // 2. 校验必需列是否存在（防止下游处理报错）
    const hasRequiredColumns = validateColumns(excelData, REQUIRED_COLUMNS);
    if (!hasRequiredColumns) {
      alert(`Excel文件必须包含以下列：\n${REQUIRED_COLUMNS.join(', ')}`);
      return;
    }
    
    // 3. 按"货物或应税劳务名称"分组
    const rawGroups = groupExcel(excelData, '货物或应税劳务名称'); 
    
    // 4. 存入Pinia（内部会自动预处理三张表）
    groupStore.setGroups(rawGroups);
    
    // 5. 跳转到成功页
    router.push('/success');
  } catch (err) {
    console.error('文件处理失败：', err);
    alert('文件解析失败，请检查文件格式是否正确！');
  } finally {
    // 无论成功失败，都关闭加载状态
    isLoading.value = false;
  }
};
</script>

<style scoped>
.upload-page {
  text-align: center;
  padding: 60px 20px;
  max-width: 800px;
  margin: 0 auto; /* 水平居中 */
}

.actions {
  margin-top: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 15px;
}

button {
  padding: 10px 20px;
  cursor: pointer;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  transition: background 0.3s;
}

button:hover:not(:disabled) {
  background: #359e6b;
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

span {
  color: #666;
  padding: 8px 0;
  word-break: break-all;
  max-width: 300px;
}

.loading {
  margin-top: 20px;
  color: #666;
  font-size: 14px;
}
</style>
    