import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

/**
 * 解析Excel文件为JSON数据
 * @param file 上传的文件对象
 * @returns 解析后的表格数据
 */
export const parseExcel = (file: File): Promise<Array<Record<string, any>>> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) throw new Error('文件读取失败');
        
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);
        const cleanedData: Array<Record<string, any>> = rawData.filter(
          (item): item is Record<string, any> => 
            typeof item === 'object' && item !== null && Object.keys(item).length > 0
        );
        
        resolve(cleanedData);
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsBinaryString(file);
  });
};

/**
 * 按列分组数据
 * @param data 表格原始数据
 * @param groupKey 分组的列名
 * @returns 分组后的数据，包含原始名称和清洗后的名称
 */
// src/utils/excelHelper.ts
export const groupExcel = (
  data: Array<Record<string, any>>,
  groupKey: string
): Record<string, { rawName: string; data: Array<Record<string, any>> }> => {
  // Excel Sheet 禁止的字符：:、/、?、*、[、]、\、"、<、>、|
  const ILLEGAL_SHEET_CHARS = /[\\/*?:"<>|[\]]/g; 
  return data.reduce((acc, item) => {
    const rawName = item[groupKey]?.toString() || '未分类'; // 原始名称（含*，用于展示）
    const sheetName = rawName.replace(ILLEGAL_SHEET_CHARS, '').trim() || '未分类'; // 清洗后名称（用于Excel）
    
    if (!acc[sheetName]) {
      acc[sheetName] = { rawName, data: [] };
    }
    acc[sheetName].data.push(item);
    return acc;
  }, {} as Record<string, { rawName: string; data: Array<Record<string, any>> }>);
};

/**
 * 处理分组数据：过滤红冲、校验蓝票、查找重复行
 * @param groupData 分组原始数据
 * @param columns 列名配置
 * @returns 原表（去重+过滤）、重复表、疑似问题清单
 */
export interface ProcessedTables {
  original: Array<Record<string, any>>; // 去重后的原表
  duplicates: Array<Record<string, any>>; // 重复行
  suspicious: Array<Record<string, any>>; // 疑似问题发票
}

export const processGroupData = (
  groupData: Array<Record<string, any>>,
  columns: {
    taxTotal: string; // 价税合计列名
    remark: string; // 备注列名
    invNumber: string; // 数电发票号码列名
    status: string; // 发票状态列名
  }
): ProcessedTables => {
  const { taxTotal, remark, invNumber, status } = columns;
  const RED冲_STATUS = '已红冲-全额'; // 红冲状态关键词
  const BLUE_PREFIX = '被红冲蓝字数电发票号码: '; // 蓝票备注前缀

  // 步骤 1：过滤「已红冲-全额」的行
  const filtered = groupData.filter(item => {
    const statusVal = item[status]?.toString() || '';
    return !statusVal.includes(RED冲_STATUS);
  });

  // 步骤 2：处理蓝票校验，收集疑似问题
  const suspicious: Array<Record<string, any>> = [];
  const validData: Array<Record<string, any>> = [];

  filtered.forEach(item => {
    const remarkVal = item[remark]?.toString() || '';
    if (remarkVal.startsWith(BLUE_PREFIX)) {
      // 提取蓝票号码
      const blueInvNum = remarkVal.replace(BLUE_PREFIX, '').trim();
      // 检查数电发票列是否存在匹配
      const hasMatch = filtered.some(row => {
        const invNum = row[invNumber]?.toString() || '';
        return invNum === blueInvNum;
      });
      if (!hasMatch) {
        suspicious.push(item); // 无匹配，加入疑似清单
        return;
      }
    }
    validData.push(item); // 有效数据，进入重复校验
  });

   // 步骤 3：按「价税合计 + 备注」分组，拆分重复行（保留第一个，其余进重复表）
  const groupKey = (item: Record<string, any>) => 
    `${item[columns.taxTotal]}__${item[columns.remark]}`; 

  const grouped = groupData.reduce((acc, item) => {
    const key = groupKey(item);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {} as Record<string, Array<Record<string, any>>>);

  // 拆分逻辑：只保留每个分组的第一个，其余标记为重复
  const duplicates: Array<Record<string, any>> = [];
  const original: Array<Record<string, any>> = [];

  Object.values(grouped).forEach(items => {
    if (items.length === 1) {
      original.push(items[0]); // 唯一行，直接保留
    } else if (items.length >= 2) {
      original.push(items[0]); // 保留第一个
      duplicates.push(...items.slice(1)); // 从第二个开始标记为重复
    }
  });

  return { original, duplicates, suspicious };
};

/**
 * 生成多Sheet的Excel文件
 * @param sheets 数组：{ name: Sheet名称, sheet: 数据 }
 * @param fileNamePrefix 下载文件名前缀
 */
export const generateMultiSheetExcel = (
  sheets: { name: string; sheet: Array<Record<string, any>> }[],
  fileNamePrefix: string
) => {
  const workbook = XLSX.utils.book_new();
  sheets.forEach(({ name, sheet }) => {
    if (sheet.length === 0) return; // 空表跳过
    const worksheet = XLSX.utils.json_to_sheet(sheet);
    XLSX.utils.book_append_sheet(workbook, worksheet, name);
  });
  const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'binary' });
  const blob = new Blob([s2ab(wbout)], { type: 'application/octet-stream' });
  saveAs(blob, `${fileNamePrefix}_${Date.now()}.xlsx`);
};

/**
 * 校验Excel是否包含必需列
 * @param data 解析后的Excel数据
 * @param requiredColumns 必需列名数组
 * @returns 是否通过校验
 */
export const validateColumns = (
  data: Array<Record<string, any>>,
  requiredColumns: string[]
): boolean => {
  if (data.length === 0) return false;
  const existingColumns = Object.keys(data[0]);
  return requiredColumns.every(col => existingColumns.includes(col));
};

// 辅助函数：字符串转ArrayBuffer
const s2ab = (s: string) => {
  const buf = new ArrayBuffer(s.length);
  const view = new Uint8Array(buf);
  for (let i = 0; i < s.length; i++) view[i] = s.charCodeAt(i) & 0xff;
  return buf;
};
