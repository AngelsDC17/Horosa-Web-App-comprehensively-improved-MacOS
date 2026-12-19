// 姓名本的键与「同一条」口径(单一出处,零依赖的叶子):姓名本 store 与存储键注册表的全量恢复并集规格同引用这一份。
// 一个姓名(姓 + 名)只占一条:再存同名的是更新那一条;恢复备份时同一编号或同一姓名都算同一条,本机那条为准。
export const XINGMING_BOOK_KEY = 'horosa.xingming.book.v1';
export const XINGMING_BOOK_MAX = 200;
export const XINGMING_BOOK_RESTORE_MERGE = Object.freeze({ shape: 'array', id: [['id'], ['surname', 'given']], time: 'updatedAt', order: 'newest-first', cap: XINGMING_BOOK_MAX });
