// Windows 文件名禁用字符（含控制字符），其余平台同样兼容
const INVALID_FILE_NAME_CHARS = /[<>:"/\\|?*\u0000-\u001f]/g;

/** 把简历名转成跨平台安全的文件名，空名称时退回 fallback */
export const toSafeFileName = (name: string, fallback: string): string => {
  const sanitized = name
    .replace(INVALID_FILE_NAME_CHARS, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.\s]+$/g, "");

  return sanitized || fallback;
};
