// src/store/groupStore.ts
import { defineStore } from 'pinia';
import { processGroupData } from '../utils/excelHelper';
import { columnConfig } from '../utils/config'; // 公共列配置

export const useGroupStore = defineStore('groupStore', {
  state: () => ({
    groups: {} as Record<string, { 
      rawName: string; 
      data: Array<Record<string, any>>; 
      original: Array<Record<string, any>>; // 预处理：去重原表
      duplicates: Array<Record<string, any>>; // 预处理：重复行
      suspicious: Array<Record<string, any>>; // 预处理：疑似问题
    }>,
  }),
  actions: {
    setGroups(rawGroups: Record<string, { rawName: string; data: Array<Record<string, any>> }>) {
      // 对每个分组预处理，保存三张表
      const processedGroups: Record<string, typeof this.groups['']> = {};
      Object.entries(rawGroups).forEach(([sheetName, groupInfo]) => {
        const { original, duplicates, suspicious } = processGroupData(
          groupInfo.data,
          columnConfig // 传入公共列配置
        );
        processedGroups[sheetName] = {
          ...groupInfo,
          original,
          duplicates,
          suspicious,
        };
      });
      this.groups = processedGroups;
    },
  },
});