import storage from "../../core/storage";
import { STATUS_TEXT, STORAGE_EXIST } from "./initData";

const InitData = new Map();
const SliceNum = 20; // 默认每个子数组的长度

function IndexedDB() {
  this.result = {
    status: 0,
    data: null,
    message: "数据异常",
  };

  this.initResult = function () {
    this.result = {
      status: 0,
      data: null,
      message: "数据异常",
    };
  };

  this.initData = function () {
    STORAGE_EXIST.forEach((item, index) => {
      storage.getItem(item, (error, str) => {
        try {
          let data = null;
          if (str) {
            data = JSON.parse(str);
            if (data.length === undefined) {
              InitData.set(item, data);
            } else {
              const TempArray = this.sliceArray(data);
              this.traverseMap(item, TempArray);
            }
          }
        } catch (e) {
          console.log(e);
        }
      });
    });
  };

  this.initObjData = function (key) {
    return new Promise((resolve, reject) => {
      storage.getItem(key, (error, str) => {
        try {
          let data = null;
          if (str) {
            data = JSON.parse(str);
            resolve(data);
          } else {
            throw "数据为空";
          }
        } catch (e) {
          reject(this.result);
        }
      });
    });
  };

  this.isExist = function (key) {
    if (!STORAGE_EXIST.includes(key)) {
      this.result.message = STATUS_TEXT["null"];
      return false;
    }
    return true;
  };

  this.sliceArray = function (array) {
    let result = [];
    for (let i = 0, len = array.length; i < len; i += SliceNum) {
      result.push(array.slice(i, i + SliceNum));
    }
    return result;
  };

  this.traverseMap = function (key, sliceArray) {
    sliceArray.forEach((item, index) => {
      InitData.set(key + index, item);
    });
  };
}

IndexedDB.prototype = {
  get: async function ({
    key,
    pageIndex = 0,
    callBackType = "array",
    id = "",
  }) {
    // 0. 如果存入的是对象，直接返回就可以了
    // 1. 是否初始化过了，如果没有定义过就，返回错误
    // 2. 存在的话，就处理返回InitData的值
    // 3. 返回的值，如果传了页码进来的话，就分页返回回去
    let tempDataObj = null;
    if (id) {
      tempDataObj = await this.initObjData(key + id);
    }
    return new Promise((resolve, reject) => {
      if (!this.isExist(key)) {
        this.initResult();
        reject(this.result);
      }
      // todo: 这个值传进来有模糊的作用，不应该这样的, 之后不用开发者进行判断自己存在本地的是什么参数才行
      if (callBackType === "obj") {
        if (InitData.get(key)) {
          resolve(InitData.get(key));
        } else {
          resolve(tempDataObj);
        }
      }
      if (pageIndex === 0 && !InitData.has(key + pageIndex)) {
        this.initResult();
        reject(this.result);
      }

      if (pageIndex > 0 && !InitData.has(key + pageIndex)) {
        resolve([]);
      }
      resolve(InitData.get(key + pageIndex));
    });
  },

  set: function (key, list, id = "") {
    if (!this.isExist(key)) return;
    return new Promise((resolve, reject) => {
      storage.setItem(key + id, JSON.stringify(list), (status) => {
        if (!status) {
          this.result = {
            status: 1,
            data: list,
            message: "数据存储成功",
          };
          this.initData();
          resolve(this.result);
        } else {
          reject(this.result);
        }
      });
    });
  },

  update: function () {
    // if (!this.isExist) return
  },
};

const contantIndexDB = new IndexedDB();
contantIndexDB.initData();

global.IndexedDB = contantIndexDB;
global.global_StatusBarColor = "light";
global.RadarJumpRoutingRecord = "";
global.RadarJumpRoutingRecordCuId = "";
global.global_isHasAuthNewGood = 1; // 是否有新建自卖商品的权限
global.currentMerchantCodeInClerk = "";
global.global_currentIsShowRelateMerchant = true;

// 测试
global.全局_在名片列表这里再拿一次http = null;
global.全局_在名片列表这里再拿一次的rsa = null;
global.全局_在名片列表上从缓冲拿用户数据 = null;

global.global_mainColor = {
  backgroundColor: "#f8f8f8",
  mainColor: "#2E6DFF",
  mainColorOpacityBg: "#2E6DFF0D",
  textBlack: "#27292B",
};
