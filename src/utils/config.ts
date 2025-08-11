// src/utils/config.ts
// 必需列名（上传时校验）
export const REQUIRED_COLUMNS = [
  '价税合计',      // 价税合计列名
  '备注',          // 备注列名
  '数电发票号码',  // 数电发票号码列名
  '发票状态',      // 发票状态列名
  '货物或应税劳务名称' // 分组依据列
];

// 列名配置（传给processGroupData）
export const columnConfig = {
  taxTotal: '价税合计',
  remark: '备注',
  invNumber: '数电发票号码',
  status: '发票状态',
};