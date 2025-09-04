/*
 *
 * Created by Stone
 * author: 吴雨村
 * Date: 2021/6/23
 *
 */

export function idx<T>(f: () => T, defaultValue?: T | string) {
  try {
    const res = f();
    return res === null || res === undefined || isNaN(res) ? defaultValue : res;
  } catch (e) {
    return defaultValue;
  }
}
