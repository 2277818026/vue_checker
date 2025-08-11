<template>
  <div class="success-page">
    <h2>文件上传成功</h2>

    <!-- 总表下载（居中） -->
    <div class="total-download">
      <button @click="downloadTotal">下载总表（原表+重复+疑似）</button>
    </div>

    <!-- 分组下载列表（居中布局） -->
    <div 
      class="group-list" 
      :style="{ display: groupEntries.length ? 'block' : 'none' }"
    >
      <div 
        class="group-item" 
        v-for="([sheetName, groupInfo], index) in groupEntries" 
        :key="index"
      >
        <span>{{ groupInfo.rawName }}</span>
        <button @click="downloadGroup(sheetName, groupInfo)">下载</button>
      </div>
    </div>

    <!-- 空状态（居中） -->
    <div v-if="!groupEntries.length" class="empty">
      <p>未检测到有效分组数据</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useGroupStore } from '../store/groupStore';
import { generateMultiSheetExcel } from '../utils/excelHelper';

// 从 Pinia 获取预处理后的分组数据（含 original/duplicates/suspicious）
const groupStore = useGroupStore();
const groupEntries = computed(() => Object.entries(groupStore.groups));

// 汇总总表数据（直接复用分组预处理结果）
const totalOriginal = computed(() => {
  const data: Record<string, any>[] = [];
  groupEntries.value.forEach(([_, group]) => data.push(...group.original));
  return data;
});
const totalDuplicates = computed(() => {
  const data: Record<string, any>[] = [];
  groupEntries.value.forEach(([_, group]) => data.push(...group.duplicates));
  return data;
});
const totalSuspicious = computed(() => {
  const data: Record<string, any>[] = [];
  groupEntries.value.forEach(([_, group]) => data.push(...group.suspicious));
  return data;
});

// 下载总表（自动跳过空表）
const downloadTotal = () => {
  const sheets = [
    { name: '总表_原表汇总', sheet: totalOriginal.value },
    { name: '总表_重复数据汇总', sheet: totalDuplicates.value },
    { name: '总表_疑似问题汇总', sheet: totalSuspicious.value },
  ];
  generateMultiSheetExcel(sheets, '总表');
};

// 下载单个分组（必须用【清洗后的 sheetName】避免非法字符）
const downloadGroup = (
  sheetName: string, // 清洗后的 Sheet 名（无非法字符）
  groupInfo: { 
    rawName: string; // 原始名称（带*，仅展示）
    original: Record<string, any>[];
    duplicates: Record<string, any>[];
    suspicious: Record<string, any>[];
  }
) => {
  const sheets = [
    { name: `${sheetName}_原表`, sheet: groupInfo.original },
    { name: `${sheetName}_重复表`, sheet: groupInfo.duplicates },
    { name: `${sheetName}_疑似问题`, sheet: groupInfo.suspicious },
  ];
  generateMultiSheetExcel(sheets, sheetName);
};
</script>

<style scoped>
/* 页面容器：全局居中 */
.success-page {
  text-align: center;
  padding: 40px 20px;
  max-width: 800px;
  margin: 0 auto; /* 水平居中 */
}

/* 总表下载区域 */
.total-download {
  margin-bottom: 30px;
}
.total-download button {
  padding: 10px 24px;
  background: #42b983;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s;
}
.total-download button:hover {
  background: #359e6b;
}

/* 分组列表：强制居中，排版整齐 */
.group-list {
  margin: 0 auto;        /* 水平居中 */
  max-width: 500px;     /* 限制宽度，避免拉伸 */
  text-align: left;     /* 内部文字左对齐，按钮右对齐 */
}

/* 单个分组项：弹性布局，按钮靠右 */
.group-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 12px 0;
  padding: 12px 16px;
  border: 1px solid #eee;
  border-radius: 4px;
}
.group-item span {
  color: #333;
}
.group-item button {
  padding: 6px 12px;
  background: #42b983;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s;
}
.group-item button:hover {
  background: #359e6b;
}

/* 空状态 */
.empty {
  color: #999;
  margin-top: 20px;
}
</style>