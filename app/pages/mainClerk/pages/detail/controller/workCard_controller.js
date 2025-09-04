import { getClerkCheckFollowStatus } from "../../../../../card/detail/apis";
import { DeviceEventEmitter } from "react-native";
import api from "../../../../../core/api";
import util from "../../../../../core/util";
import { getParamsCopartner } from "../assets/utils";
import Toast from "react-native-root-toast";
const TOAST_CONFIG = {
  duration: Toast.durations.SHORT,
  position: Toast.positions.BOTTOM,
};

class WorkCardController {
  constructor(props) {
    this.clerkData = props && props.data;
  }
  // 判断名片状态是否失效，失效就直接返回上一页
  hasInvalidOfClerk(dataList) {
    return new Promise((resolve, reject) => {
      let clerkStatus = util.clerkStatus(dataList);
      if (!clerkStatus.accept) {
        if (clerkStatus.discript) {
          Toast.show(`错误：${clerkStatus.discript}`, {
            duration: Toast.durations.SHORT,
            position: Toast.positions.CENTER,
          });
        } else {
          Toast.show("名片状态失效，暂不能分享", {
            duration: Toast.durations.SHORT,
            position: Toast.positions.CENTER,
          });
        }
        reject(false);
      }

      resolve(true);
    });
  }
  // 判断是否已经收藏该名片 1. 获取当前的状态，如果没有收藏就去收藏，如果已经收藏了就返回真，否则自动收藏
  async getStatusOfFollow(data) {
    const { clerkData, clerkId } = data;
    const { merchantCode } = clerkData;
    try {
      let returnResulte = true;
      const _result = await getClerkCheckFollowStatus({ clerkId });
      if (!_result && merchantCode && merchantCode !== "temporary") {
        const params = {
          userId: api.d.user.id,
          merchantCode,
          clerkId,
        };
        const _followResulte = await api.clerk_situation_add_clerk_promis(
          params
        );
        returnResulte = _followResulte;
        Toast.show("收藏成功", TOAST_CONFIG);
      }

      return new Promise((resolve) => {
        resolve(returnResulte);
      });
    } catch (e) {
      return new Promise((resolve) => {
        resolve(false);
      });
    }
  }
  // 手动切换收藏该名片
  async handleFollowClerk(data) {
    const { follow, clerkData } = data;
    try {
      let returnResulte = true;
      if (follow) {
        const params = {
          clerkIds: JSON.stringify([clerkData.clerkId]),
        };
        await api.clerk_situation_delete_ids_promise(params);
        returnResulte = false;
        Toast.show("取消收藏成功", TOAST_CONFIG);
      } else {
        const { merchantCode, clerkId } = clerkData;
        if (merchantCode && merchantCode !== "temporary") {
          const params = {
            userId: api.d.user.id,
            merchantCode,
            clerkId,
          };
          const _followResulte = await api.clerk_situation_add_clerk_promis(
            params
          );
          returnResulte = _followResulte;
          Toast.show("收藏成功", TOAST_CONFIG);
        }
      }

      return new Promise((resolve) => {
        resolve(returnResulte);
      });
    } catch (e) {
      const text = follow ? "取消失败" : "收藏失败";
      Toast.show(text, TOAST_CONFIG);
    }
  }
  // delete clerk : 1. alert tip 2. comfirmDelete
  confirmDel = () => {
    return new Promise((resolve, reject) => {
      api.clerk_apply_merchant_del(
        this.clerkData.id,
        this.clerkData.merchantCode,
        () => {
          Toast.show("删除成功", TOAST_CONFIG);
          resolve(true);
        },
        () => {
          reject(false);
        }
      );
    });
  };
  // 判断你是否通过名片企业的审核
  notApproved = () => {
    if (this.clerkData.status === 2) {
      Toast.show("您未通过审核", TOAST_CONFIG);
    }
    return this.clerkData.status === 2;
  };

  // nav Routers
  navRoutes = (e, options) => {
    if (this.notApproved()) return;
    switch (e) {
      case "qrCode":
        DeviceEventEmitter.emit("NavView", {
          func: "navigate",
          name: "MerchantClerkQrcode",
          options: { data: this.clerkData },
        });
        break;
      case "IMCollection":
        DeviceEventEmitter.emit("NavView", {
          func: "navigate",
          name: "MerchantClerkFavorite",
          options: {},
        });
        break;
      case "MineTeam":
        const routeData = getParamsCopartner(this.clerkData);
        DeviceEventEmitter.emit("NavView", {
          func: "navigate",
          name: "CopartnerDetail",
          options: routeData,
        });
        break;
      case "PointsDetail":
        DeviceEventEmitter.emit("NavView", {
          func: "navigate",
          name: "PointsDetail",
          options,
        });
        break;
      case "EditClerk":
        DeviceEventEmitter.emit("NavView", {
          func: "replace",
          name: "SelectCardTemplate",
          options: { data: this.clerkData },
        });
        break;
      default:
        // 不用特殊的处理就直接进入到这里进行页面的跳转 ,此时e就是路由的key值
        DeviceEventEmitter.emit("NavView", {
          func: "navigate",
          name: e,
          options,
        });
        break;
    }
  };
}

export default WorkCardController;
