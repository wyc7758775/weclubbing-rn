import React from "react";
import { Platform, DeviceEventEmitter } from "react-native";
import util from "../../../../../core/util";
import Display from "../../../../../core/Display";
import {
  getCountByParentUser,
  getMerchantName,
  listInrewardPage,
} from "../../../../../card/detail/apis";
import service from "../../../../mainClerk/api";
import api from "../../../../../core/api";
import radar from "../../../../../component/radar";
import Toast from "react-native-root-toast";
import { comStyle } from "../../../../../RealEstate/styles/comStyle";

// 各个商务皮肤对应的企业,返回的弹窗
const merchantOfCardText = {
  card_1225: "商家",
  card_365: "365",
  card_blue: "商家",
  card_yellow: "品牌",
  card_black: "旗舰",
  card_violet: "旗舰",
  card_control: "智控",
  card_51: "智控",
  card_52: "智控",
};
// 返回false代表没问题，返回有值，说明没有使用这个模版的权限
export const isAuthority = (styleId, merchantType) => {
  if (
    styleId === "card_1225" ||
    styleId === "card_0000_01" ||
    styleId === "card_0000_02" ||
    styleId === "card_spring_01" ||
    styleId === "card_spring_02"
  ) {
    return false;
  }
  // 智控 - 旗舰 - 品牌 - 普通
  if (["mainStore", "branchStore"].includes(merchantType)) {
    return false;
  } else if (["ultimate"].includes(merchantType)) {
    if (["card_control", "card_51", "card_52"].includes(styleId)) {
      return "智控";
    }
    return false;
  } else if (["channel"].includes(merchantType)) {
    if (
      [
        "card_black",
        "card_violet",
        "card_control",
        "card_51",
        "card_52",
      ].includes(styleId)
    ) {
      return merchantOfCardText[styleId];
    }
    return false;
  } else if (["merchant"].includes(merchantType)) {
    if (!["card_365", "card_blue"].includes(styleId)) {
      return merchantOfCardText[styleId];
    }
    return false;
  }
};

/*
 * @data: 名片商城的数据
 * @role: 当前这个用户在这个账号下面的权限
 * */
export const hasBonus = ({ goodsData, role = 0 }) => {
  //内部商城 共享合伙人提成，事业合伙人提成
  var minBonus = 0;
  var maxBonus = 0;
  var minManagerBonus = 0;
  var maxManagerBonus = 0;
  var map = {};
  if (goodsData.typeCode == "inreward" && goodsData.inRewardEventProduct) {
    for (var i = 0; i < goodsData.inRewardEventProduct.length; i++) {
      var item = goodsData.inRewardEventProduct[i];
      var data = {};
      if (map[item.skuProperties]) {
        data = map[item.skuProperties];
        data.discountPrice = item.discountPrice;
        data.bonus = item.bonus;
        data.managerBonus = item.managerBonus;
      } else {
        data.discountPrice = item.discountPrice;
        data.bonus = item.bonus;
        data.managerBonus = item.managerBonus;
        map[item.skuProperties] = data;
      }
    }
  }
  for (var i in map) {
    if (minBonus == 0) {
      if (goodsData && goodsData.typeCode == "inreward") {
        minBonus = map[i].bonus;
        minManagerBonus = map[i].managerBonus;
      }
    }
    //minBonus
    if (goodsData && goodsData.typeCode == "inreward") {
      if (map[i].bonus < minBonus) {
        minBonus = map[i].bonus;
      }
      if (map[i].bonus > maxBonus) {
        maxBonus = map[i].bonus;
      }
      if (map[i].managerBonus < minManagerBonus) {
        minManagerBonus = map[i].managerBonus;
      }
      if (map[i].managerBonus > maxManagerBonus) {
        maxManagerBonus = map[i].managerBonus;
      }
    }
  }

  var stringBonus = 0;
  var stringManageBonus = 0;
  var orgiolBonus = minBonus ? util.fen2yuan(minBonus) : 0;
  var orgiolManageBonus = minManagerBonus ? util.fen2yuan(minManagerBonus) : 0;
  //判断角色
  if (role == 0) {
    if (minBonus) {
      stringBonus = util.fen2yuan(minBonus, true);
    }
  } else if (role == 1) {
    if (minBonus && minManagerBonus) {
      stringBonus =
        util.fen2yuan(minBonus) + " + " + util.fen2yuan(minManagerBonus);
    }
    if (minManagerBonus) {
      stringManageBonus = util.fen2yuan(minManagerBonus);
    }
  } else if (role == 2) {
    if (minBonus) {
      stringBonus = util.fen2yuan(minBonus);
    }
    if (minBonus && minManagerBonus) {
      stringManageBonus = util.fen2yuan(minManagerBonus);
    }
  }

  const hasBonusPrice =
    orgiolManageBonus || orgiolBonus || stringBonus || stringManageBonus; // 是否有值
  return {
    orgiolManageBonus,
    orgiolBonus,
    stringBonus,
    stringManageBonus,
    hasBonusPrice,
  };
};

export const itemHeight = (goodsData, role) => {
  const { hasBonusPrice } = hasBonus({ goodsData: goodsData, role: role });
  const baseHeight = 216 + 16 + 8 - 32 + 4;
  const tempH = [14, 56, 42];
  const tempRole = role === undefined ? 1 : role;
  const extraHeight = hasBonusPrice ? tempH[tempRole] || 0 : 0;
  const height = Display.w1(extraHeight + baseHeight) + 32;
  return height;
};

// 是否展示下面商品或者动态
export const isShowBottomMenue = (merchantCode, status) => {
  return (
    merchantCode &&
    merchantCode != "temporary" &&
    status != null &&
    status != undefined &&
    status != 2
  );
};

// 是否展示手机号码
export const getStatusOfIsShowWxPhone = (
  isMind,
  isOneShelfStore,
  lookEachOther
) => {
  let tempStatus = true;
  if (!isMind) {
    tempStatus = lookEachOther;
  }
  if (isOneShelfStore) {
    tempStatus = true;
  }

  return tempStatus;
};

// 获取当前列表的名字 企业动态 - 商品列表
export const getMenusName = async (merchantCode) => {
  let productName = "商品列表";
  let newsName = "企业动态";
  try {
    const productNameData = await getMerchantName({ merchantCode });
    const newsNameData = await getMerchantName({
      merchantCode,
      type: "clerkNewsName",
      code: "clerk.news.name",
    });

    return new Promise((resolve) => {
      resolve({
        productName: productNameData.value,
        newsName: newsNameData.value,
      });
    });
  } catch (e) {
    return new Promise((resolve) => {
      resolve({
        productName,
        newsName,
      });
    });
  }
};
// 获取当前企业动态和商品列表哪一个优先 '0': 默认商品列表在左边 ---- '1': 动态在左边
export const getMenusSort = async (merchantCode) => {
  try {
    const _result = await service.listMerchantListConfig({
      merchantCode,
      type: "merchantIndexCard",
      code: "merchant.index.card",
    });
    if (_result) {
      return new Promise((resolve) => {
        resolve(_result[0].value);
      });
    }
  } catch (e) {
    return new Promise((resolve) => {
      resolve("0");
    });
  }
};

// 获取当前登陆用户是否已经收藏了该名片(不是自己的名片)
export const getHasFollow = async () => {};
// 获取跳转我的团队中的参数
export const getParamsCopartner = (data) => {
  const {
    merchantBgUrls,
    clerkId,
    name,
    merchantCode,
    merchantName,
    merchantHeadimg,
    phone,
    role,
    tagCode,
    tagName,
    userCode,
    userId,
  } = data;
  const params = {
    bg: merchantBgUrls,
    clerkName: name,
    companyCode: merchantCode,
    companyName: merchantName,
    headimg: merchantHeadimg,
    phone,
    role,
    tagCode,
    tagName,
    userCode,
    userId,
    clerkId,
  };
  return { ...params, ...{ userCode: (api.d.user && api.d.user.code) || "" } };
};
// 获取旗下精英人数
export const getCountOfParentUser = async (data) => {
  let { userId, merchantCode, role, parentUserId } = data;
  try {
    if (role != null && role != undefined && role == 0 && parentUserId) {
      userId = parentUserId;
    }
    const params = {
      merchantCode,
      userId,
    };
    const _result = await getCountByParentUser(params);
    return new Promise((resolve) => {
      resolve(_result);
    });
  } catch (e) {
    return new Promise((resolve) => {
      resolve(0);
    });
  }
};

// 获取商品列表
export const getGoods = async (
  dataList,
  categoryCode,
  merchantCode,
  pageIndex
) => {
  try {
    if (dataList.merchantCode != "temporary" && dataList.status != 2) {
      const params = {
        storeCode: merchantCode,
        pageIndex: pageIndex,
        pageLimit: 20,
        sortType: "customize",
        sortOrder: "asc",
        categoryCode: categoryCode,
      };

      if (
        Platform.OS === "ios" &&
        api.d.event_hidden &&
        api.d.event_hidden == 1
      ) {
        params.excludedProductTypeCodes = JSON.stringify(["virtual"]);
        params.hidden = 1;
      }
      const _result = await listInrewardPage(params);
      return new Promise((resolve) => {
        let tempList = _result.list;
        tempList.forEach((item, index) => {
          const firstRowItemHeight = index < 2 && Display.w1(16);
          item.height =
            itemHeight(item, dataList.role) + (firstRowItemHeight || 0);
        });
        resolve(tempList);
      });
    }
  } catch (e) {
    return new Promise((resolve) => {
      resolve(null);
    });
  }
};
// 获取分享的表头
export const getTitleOfShare = (dataList) => {
  let name = "";
  let finalName = "这是我的名片，请惠存";
  if (dataList) {
    if (
      dataList.merchantShortName &&
      dataList.merchantShortName.length > 0 &&
      dataList.name
    ) {
      name = dataList.merchantShortName + " " + dataList.name;
    } else if (
      dataList.merchantName &&
      dataList.merchantName.length > 0 &&
      dataList.name
    ) {
      name = dataList.merchantName + " " + dataList.name;
    } else if (
      dataList.company &&
      dataList.company.length > 0 &&
      dataList.name
    ) {
      name = dataList.company + " " + dataList.name;
    }
  }
  if (name !== "") {
    finalName = name + "的名片，请惠存";
  }

  return finalName;
};

export const getCoverOfShare = (dataList) => {
  return dataList &&
    dataList.merchantBgUrls &&
    dataList.merchantBgUrls.length > 0
    ? dataList.merchantBgUrls[0]
    : "";
};
// 雷达收集
export const initRadarcollect = (data) => {
  const { merchantCode, clerkId, radarScene, userCode, startTimestamp } = data;

  if (
    !(
      merchantCode &&
      merchantCode != "" &&
      clerkId &&
      startTimestamp &&
      api.d.user &&
      api.d.user.id
    )
  )
    return;

  let currentTimestamp = new Date().getTime();
  const params = {
    merchantCode,
    userId: api.d.user && api.d.user.id ? api.d.user.id : "",
    clerkId,
    visitor: "app" + currentTimestamp + "abc",
    scene: radarScene != "" ? radarScene + merchantCode : "APP" + merchantCode,
    sceneDT: "0",
    progress: 100,
    pageDescribe: "名片详情",
    // higherLevelCode: userCode
  };
  radar.getOfCurrentRadar("clerk", params, startTimestamp);
};

// 点击邀请合伙人南牛
export const btnInvateSales = (clerkInfo) => {
  let shareInvitation = false;
  if (clerkInfo && clerkInfo.merchantStatus == 3) {
    if (
      clerkInfo.merchantCode &&
      api.d.user.merchantCode &&
      clerkInfo.merchantCode == api.d.user.merchantCode
    ) {
      DeviceEventEmitter.emit("showPastDuePay");
    } else {
      Toast.show("企业已过期，部分功能暂时无法使用！");
    }
  } else {
    let clerkStatus = util.clerkStatus(clerkInfo);
    if (!clerkStatus.accept) {
      if (clerkStatus.discript) {
        Toast.show(clerkStatus.discript + "，不能分享邀请", {
          duration: Toast.durations.SHORT,
          position: Toast.positions.CENTER,
        });
      } else {
        Toast.show("名片状态失效，不能分享邀请", {
          duration: Toast.durations.SHORT,
          position: Toast.positions.CENTER,
        });
      }
      return;
    }

    shareInvitation = true;
  }

  return shareInvitation;
};
