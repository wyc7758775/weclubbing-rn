import React from "react";
import {
  View,
  Dimensions,
  Image,
  TouchableOpacity,
  Platform,
  DeviceEventEmitter,
  Clipboard,
} from "react-native";

import { captureRef } from "react-native-view-shot";
import Toast from "react-native-root-toast";
import press from "../core/press";

import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import ShareModule from "../component/shareModule";
import ButtonSubmit from "../component/ButtonSubmit";
import CardPop from "./edite/components/pop";
import constants from "../component/multiview/constants";
import MerchantClerkCollection from "./MerchantClerkCollection";
import ShareInvitationStaff from "../ShareInvitationStaff";

import MapInWebVIew from "../pages/mainClerk/pages/detail/MapInWebVIew";
import MainStoreExtra from "../pages/mainClerk/pages/detail/MainStoreExtra";
import ClerkCover from "../pages/mainClerk/pages/detail/ClerkCover";
import HeaderTitle from "../pages/mainClerk/pages/detail/HeaderTitle";
import ClerkCard from "../pages/mainClerk/pages/detail/ClerkCard";
import SuspensionButton from "../pages/mainClerk/pages/detail/SuspensionButton";
import WorkDetail from "./WorkDetail";
import MainClerkMessageMgr from "../noticemessege/MainClerkMessageMgr";
import StickyButton from "../pages/mainClerk/pages/detail/StickyButton";
import GoodsListTypes from "../pages/mainClerk/pages/detail/goodsListTypes";
import NewsCategory from "../pages/mainClerk/pages/detail/newsMernusList";
import CellByStrip from "../pages/mainClerk/pages/detail/components/CellByStrip";
import LiveCellView from "../pages/mainClerk/pages/detail/components/LiveCellView";
import { CLERK_TYPE } from "../pages/mainClerk/assets/contants";
import { isAuthority } from "../pages/mainClerk/pages/detail/assets/utils";
import { captureConfig } from "../pages/mainClerk/pages/detail/assets/config";
import WorkCardController from "../pages/mainClerk/pages/detail/controller/workCard_controller";
import SignContextController from "../pages/mainClerk/pages/detail/controller/signcontext_controller";
import MenueSwiper from "../pages/mainClerk/pages/detail/MenueSwiper";
import PanResponderButton from "../pages/components/PanResponderButton/PanResponderButton";

import NavView from "../core/NavView";
import styles from "../core/styles";
import Display from "../core/Display";
import api from "../core/api";
import constant from "../core/constant";
import util from "../core/util";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";
import PopOfLinkMan from "../pages/mainClerk/pages/detail/popOflinkMan";

import {
  btnInvateSales,
  getCountOfParentUser,
  getCoverOfShare,
  getGoods,
  getMenusName,
  getMenusSort,
  getStatusOfIsShowWxPhone,
  getTitleOfShare,
  initRadarcollect,
  isShowBottomMenue,
} from "../pages/mainClerk/pages/detail/assets/utils";
import {
  templateIconBgColor,
  templateByTypeToBusiness,
  templateFontColor,
} from "./detail/util";
import radar from "../component/radar";

import {
  getMerchantInfo,
  getMerchantClerkStatus,
  exchangeClerkApply,
  getClerkInfo,
  putTopInNews,
  cancelShowNewInClerk,
} from "./detail/apis/index";

import SignContext from "../pages/mainClerk/pages/detail/SignContext";
import GroupsPopUpselected from "../message/component/GroupsPopUpselected";
import CheckinConstant from "../merchantCheckin/CheckinConstant";
import GroupPopupWindow from "../message/component/GroupPopupWindow";
import imApi from "../message/service";
import ZSList from "../component/ZSList";
import MerchantClerkProductItem from "./MerchantClerkProductItem";
import MerchantNewsItem from "../merchantNews/MerchantNewsItem";
import { idx } from "../component/ZSList/waterfall/idx";
import NewsUtil from "../merchantNews/NewsUtil";
import { getClerkList } from "./edite/apis/index";
import imUtil from "../message/util/imUtil";
import * as _ from "lodash";
import FunctionConstant from "../pages/mainClerk/assets/businessCardFunctionContants";
import number from "../core/util";
import TextView from "../component/TextView";

// noinspection JSVoidFunctionReturnValueUsed
export default class WorkCard extends NavView {
  constructor(props) {
    super(props);
    const navigationParams = this.props.navigation.state.params;
    this.id = "";
    this.merchantCode = "";
    this.groupId = "";
    this.groupList = "";
    this.isMind = true;
    let isLoginUserCompany = false;
    let isPreLook = false;
    let merchantInfo = null;
    let userId = "";
    let currentTime = null;
    let tagCodeBig = false;
    this.radarScene = "";
    this.userCode = "";
    if (navigationParams) {
      this.id =
        navigationParams.id ||
        (navigationParams.data && navigationParams.data.id) ||
        "";
      this.merchantCode =
        navigationParams.merchantCode ||
        (navigationParams.data && navigationParams.data.merchantCode) ||
        "";
      this.groupId =
        (navigationParams.data && navigationParams.data.groupId) ||
        navigationParams.groupId ||
        "";
      this.keyRouter =
        navigationParams.keyRouter ||
        (navigationParams.data && navigationParams.data.keyRouter);
      this.customMessage =
        navigationParams.data && navigationParams.data.customMessage;

      if (navigationParams.data && navigationParams.data.userCode) {
        this.userCode = navigationParams.data.userCode;
      }
      isLoginUserCompany =
        navigationParams.isLoginUserCompany ||
        (navigationParams.data && navigationParams.data.isLoginUserCompany) ||
        false;
      isPreLook = !!navigationParams.isPreLook;
      merchantInfo = navigationParams.merchantInfo;
      userId =
        navigationParams.userId ||
        (navigationParams.data && navigationParams.data.userId) ||
        (navigationParams.merchantInfo &&
          navigationParams.merchantInfo.userId) ||
        "";
      currentTime = navigationParams.currentTime || "";
      tagCodeBig = navigationParams.tagCodeBig;
      this.radarScene = navigationParams.radarScene
        ? navigationParams.radarScene
        : "";

      if (
        navigationParams.isMind != null &&
        navigationParams.isMind != undefined
      ) {
        this.isMind = navigationParams.isMind;
      }
      // 1. 自己的名片自己能够看到
      this.isMind = userId === api.d.user.id;
      // 2. 自己的企业能够看旗下名片自己能够看到 以及查看的是自己的下级
      this.isOneShelfStore =
        api.d.user && api.d.user.merchantCode === this.merchantCode;
      // 3. 名片菜单名称
      this.menusNameObj =
        navigationParams.data && navigationParams.data.menusNameObj;
      // 4. 获取当前到numColumns
      this.numColumnsObj =
        navigationParams.data && navigationParams.data.numColumnsObj;
      // 5. 获取菜单顺序
      this.menusSortObj =
        navigationParams.data && navigationParams.data.menusSortObj;
      // 6. 名片头部高度
      this.headerHeightObj =
        navigationParams.data && navigationParams.data.headerHeightObj;
      // 7. 名片动态列表头部高度
      this.stickContentShrinkHeightObj =
        navigationParams.data &&
        navigationParams.data.stickContentShrinkHeightObj;
      // 8. 获取名片详情
      this.stornClerkDetailData =
        navigationParams.data && navigationParams.data.clerkDetailData;
      // 9. 获取名片详情对应的企业
      this.merchantInfoByClerk =
        navigationParams.data && navigationParams.data.merchantInfoByClerk;
      global.currentMerchantCodeInClerk = this.merchantCode;
      global.currentClerkId = this.id;
    }

    this.scan = false;
    if (
      this.props.navigation.state.params &&
      this.props.navigation.state.params.scan
    ) {
      this.scan = this.props.navigation.state.params.scan;
    }
    this.getClerkCoverSuccess = false;
    this.defaultMenusSort =
      (this.menusSortObj && this.menusSortObj.value) || "0";
    this.WorkCardController = new WorkCardController({
      data: this.stornClerkDetailData,
    });
    this.state = {
      status: "loading",
      loadingHint: "加载中",
      isRefreshing: false,
      shareShow: false,
      shareData: "",
      id: this.id,
      userId,
      merchantCode: "",
      shareClerkShow: false,
      dataList: this.stornClerkDetailData || {},
      merchantData: this.merchantInfoByClerk || {}, // 商家信息
      productList: [], // 商品列表
      categoryCode: null,
      showLine: false, // 编辑删除
      shareInvitation: false,
      isLoginUserCompany, // 判断是否是自己的企业
      isPreLook, // 是否是编辑过来预览的

      isCardPop: false,
      merchantInfo, // 预览的时候用于保存的
      countParent: "0", // 旗下精英人数
      isNoMoreProduct: false, // 是否还有更多的商品，true没有更多的商品
      currentTime, // 当前时间
      follow: false, // 是否收藏
      changeCard: this.scan, // 是否显示交换名片
      tagCodeBig,
      otherRole: -1,
      popOfLinkManType: "link",
      clerkList: [], // 当前名片企业关联的名片
      isShowZSlist: true,
      ZSListScrollEnabled: true,

      workDetailHeight: 0,
      isShowWxPhone: false,
      clerkApplyCount: MainClerkMessageMgr.getClerkApplyCount(),
      numColumns: (this.numColumnsObj && this.numColumnsObj.value) || 2,
      menusSort: (this.menusSortObj && this.menusSortObj.value) || "0", // '0' 默认商品列表在左边 '1' 反之
      productNameOfMenu:
        (this.menusNameObj && this.menusNameObj.productName) || "商品列表",
      newsNameOfMenu:
        (this.menusNameObj && this.menusNameObj.newsName) || "企业动态",
      isLoadingContent: true,
      isShowLinkMan: false,
      bannerHeight: (this.headerHeightObj && this.headerHeightObj.value) || 400,
      stickContentShrinkHeight:
        (this.stickContentShrinkHeightObj &&
          this.stickContentShrinkHeightObj.value) ||
        400,
      isShowHeader: true,
    };
    this.screenW = Dimensions.get("window").width;
    this.screenH = Dimensions.get("window").height;
    this.groupCallBackData = null;
    this.bottom = Display.w1(
      Platform.OS === "ios" && this.screenH > 700 ? 160 : 130
    );
    if (
      api.d.MerchantClertInvateBtnY != null &&
      api.d.MerchantClertInvateBtnY != undefined
    ) {
      this.bottom = api.d.MerchantClertInvateBtnY;
    }
  }

  async componentDidMount() {
    const { isPreLook, merchantCode } = this.state;
    try {
      if (isPreLook) {
        this.setState({
          status: "content",
          dataList: this.props.navigation.state.params.data,
        });
        // preview storn init controller
        this.WorkCardController = new WorkCardController({
          data: this.stornClerkDetailData,
        });
        if (this.props.navigation.state.params.data.merchantCode) {
          this.initProductAndNewsLoad();
        }
      } else {
        await this.WorkCardController.hasInvalidOfClerk(this.state.dataList);
        this.getStorageData();
        this.initLoad();
      }
      // 名片查看次数数据采集
      if (this.state.id) {
        api.setClerkCollect({ targetId: this.state.id });
      }

      if (merchantCode && merchantCode != "temporary") {
        api.clerk_browsingel_add(merchantCode, this.id);
      }
      this.refreshListenerNews = DeviceEventEmitter.addListener(
        "merchantNewReLoad",
        this.apiGetMerchantNews
      );
      this.clerkApplyListener = DeviceEventEmitter.addListener(
        "msgCenter_clerkApplyCount",
        (e) => {
          // 监听是否有申请加入企业的人数
          if (e != null && e != undefined) {
            this.setState({ clerkApplyCount: e });
          }
        }
      );
      // 当前页面切换关联的企业
      this.routerByIm = DeviceEventEmitter.addListener(
        "keyInIMMerchantClerks",
        (e) => {
          this.groupId = e.data.groupId;
          // this.groupList = e.data.groupList
          this.userCode = e.data.userCode;
          this.isMind = e.isMine;
          this.id = e.data.id;
          this.merchantCode = e.data.merchantCode;
          this.keyRouter = e.keyRouter;

          let isLoginUserCompany = e.data.isLoginUserCompany;
          let userId = e.data.userId;
          let merchantCode = e.data.merchantCode;

          // 1. 自己的名片自己能够看到
          this.isMind = userId === api.d.user.id;
          // 2. 自己的企业能够看旗下名片自己能够看到
          this.isOneShelfStore =
            api.d.user && api.d.user.merchantCode === merchantCode;
          // || (api.d.user && api.d.user.id === e.data.parentUserId)

          this.setState(
            {
              id: e.data.id,
              merchantCode: merchantCode,
              userId: userId,
              isLoginUserCompany: isLoginUserCompany,
              status: "loading",
            },
            () => {
              this.getStorageData();
              this.initLoad(2);
              api.setClerkCollect({ targetId: this.state.id });
              api.clerk_browsingel_add(merchantCode, this.id); // 增加浏览次数
              let startTimestamp = new Date().getTime();
              this.radarCollect(startTimestamp); // 记录浏览时长
              radar.routingRecord("clerk", this.id); // 雷达相关
            }
          );
        }
      );

      this.switchclerk = DeviceEventEmitter.addListener("切换名片企业", () => {
        this.setState(
          {
            isShowZSlist: false,
            isShowHeader: false,
          },
          () => {
            this.zsLitRed && this.zsLitRed.initRequestNetworkData();
          }
        );
      });

      radar.routingRecord("clerk", this.id);
      // 雷达埋点，每5秒一次
      let startTimestamp = new Date().getTime();
      this.radarCollect(startTimestamp);
    } catch (e) {
      // console.warn('错误：', e)
      this.exitView();
    }
  }

  componentWillUnmount() {
    radar.cancelRadarCollect();
    this.refreshListenerNews && this.refreshListenerNews.remove();
    this.routerByIm && this.routerByIm.remove();
    this.clerkApplyListener && this.clerkApplyListener.remove();
    this.listtenIsIosEdite && this.listtenIsIosEdite.remove();
    this.listtenNewClerks && this.listtenNewClerks.remove();
    this.listtenDeleteClerks && this.listtenDeleteClerks.remove();
    this.switchclerk && this.switchclerk.remove();
  }

  radarCollect = (startTimestamp) => {
    initRadarcollect({
      merchantCode: this.merchantCode,
      clerkId: this.id,
      radarScene: this.radarScene,
      userCode: this.userCode,
      startTimestamp,
    });
  };

  btnInvateSalesMan = () => {
    this.setState({
      shareInvitation: btnInvateSales(this.state.dataList),
    });
  };

  // 缓存在本地的名片详情数据
  getStorageData = async () => {
    try {
      const clerkDetailData = await IndexedDB.get({
        key: "名片详情",
        callBackType: "obj",
        id: this.id,
      });
      this.groupId = clerkDetailData.groupId;
      // this.groupList = clerkDetailData.groupList
      this.setState({
        dataList: clerkDetailData,
        merchantCode: clerkDetailData.merchantCode,
      });
      const merchantInfoByClerk = await IndexedDB.get({
        key: "名片对应的企业",
        callBackType: "obj",
        id: clerkDetailData.clerkId,
      });
      this.setState({
        merchantData: merchantInfoByClerk,
      });
      this.isOneShelfStore =
        api.d.user && api.d.user.merchantCode === clerkDetailData.merchantCode;
      this.isMind = clerkDetailData.userId === api.d.user.id;
      // 由此可以判断是否在跳转前就获取到了缓冲的数据
      if (!this.numColumnsObj) {
        const numColumnsObj = await IndexedDB.get({
          key: "列表列数",
          callBackType: "obj",
          id: this.id,
        });
        const menusSortObj = await IndexedDB.get({
          key: "列表的排序",
          callBackType: "obj",
          id: this.id,
        });
        const menusNameObj = await IndexedDB.get({
          key: "名片菜单名称",
          callBackType: "obj",
          id: this.id,
        });
        const headerHeightObj = await IndexedDB.get({
          key: "名片头部高度",
          callBackType: "obj",
          id: this.id,
        });
        const stickContentShrinkHeightObj = await IndexedDB.get({
          key: "名片动态列表头部高度",
          callBackType: "obj",
          id: this.id,
        });
        this.setState({
          numColumns: numColumnsObj.value,
          menusSort: menusSortObj.value,
          productNameOfMenu: menusNameObj.productName,
          newsNameOfMenu: menusNameObj.newsName,
          bannerHeight: headerHeightObj.value,
          stickContentShrinkHeight: stickContentShrinkHeightObj.value,
        });
      }
    } catch (erro) {
      // console.warn('本地缓存数据出错：', erro)
    }
  };

  // 初始化数据
  initLoad = async (isRefresh) => {
    const { id, isLoginUserCompany } = this.state;
    this.setState({
      status: "loading",
    });
    if (!id) return;
    try {
      const clerkInfoData = await getClerkInfo({ id });
      this.groupId = clerkInfoData.groupId;
      this.clerkId = clerkInfoData.clerkId;

      if (!clerkInfoData || clerkInfoData === "-1") {
        throw "名片已删除";
      } else if (clerkInfoData.status == "-1") {
        throw "名片已失效";
      }

      const { merchantCode, status, userId, merchantStatus } = clerkInfoData;

      this.WorkCardController = new WorkCardController({
        data: {
          ...this.stornClerkDetailData,
          ...clerkInfoData,
          isLoginUserCompany,
        },
      });

      console.warn("名片详情数据:", clerkInfoData);
      this.setState(
        {
          dataList: Object.assign({}, clerkInfoData, { isLoginUserCompany }),
        },
        () => {
          IndexedDB.set("名片详情", this.state.dataList, clerkInfoData.clerkId);
        }
      );

      if (merchantCode != "temporary") {
        this.merchantCode = merchantCode;
        this.isOneShelfStore =
          api.d.user && api.d.user.merchantCode === merchantCode;
        this.isMind = userId === api.d.user.id;
        this.setState({
          merchantCode: merchantCode,
        });
      }
      // 是否已经收藏该名片
      if (
        api.d.user &&
        clerkInfoData.userId &&
        api.d.user.id != userId &&
        status === 1 &&
        merchantStatus != "0"
      ) {
        this.judgeIsFollow();
      }

      this._getStatusOfIsShowWxPhone(clerkInfoData);
      if (
        isShowBottomMenue(merchantCode, status) &&
        !isRefresh &&
        isRefresh !== 2
      ) {
        await this.initProductAndNewsLoad();
      }

      if (isRefresh === 2) {
        await this.initProductAndNewsLoad();
        this.zsLitRed && this.zsLitRed.switchTags(0);
      }

      isRefresh && this.zsLitRed && this.zsLitRed.initRequestNetworkData();

      this.setState({
        isShowZSlist: true,
        isShowHeader: true,
      });

      const merchantData = await getMerchantInfo({
        merchantCode: this.state.merchantCode || merchantCode,
      });
      this.setState({ merchantData: merchantData });

      IndexedDB.set("名片对应的企业", merchantData, clerkInfoData.clerkId);

      this.apiGetCountByParentUser(clerkInfoData); // 加载旗下人数
      if (!this.isMind && api.d.user) {
        // 如果不是自己的企业，判断是否是合伙人
        const merchantClerkData = await getMerchantClerkStatus({
          merchantCode,
          userId: api.d.user.id,
        });
        this.setState({ otherRole: merchantClerkData });
      }
    } catch (e) {
      if (e === "名片已删除") {
        Toast.show(e, {
          duration: Toast.durations.SHORT,
          position: Toast.positions.CENTER,
        });
        this.exitView();
      } else if (e === "名片已失效") {
        Toast.show(e, {
          duration: Toast.durations.SHORT,
          position: Toast.positions.CENTER,
        });
        this.exitView();
      }
    } finally {
      this.setState({
        status: "content",
      });
    }
  };

  // 判断是否展示手机号码
  _getStatusOfIsShowWxPhone = (clerkInfoData) => {
    const isOneShelfStore =
      api.d.user && api.d.user.merchantCode === clerkInfoData.merchantCode;
    const isMind = clerkInfoData.userId === api.d.user.id;
    const isShowWxPhone = getStatusOfIsShowWxPhone(
      isMind,
      isOneShelfStore,
      clerkInfoData.lookEachOther
    );
    this.setState({
      isShowWxPhone: isShowWxPhone,
    });
    return isShowWxPhone;
  };

  // 自己的名片获取关联的企业
  getClerks = async (merchantCode) => {
    // console.warn('名片数据：', this.state.dataList.merchantCode)
    if (!merchantCode) {
      merchantCode =
        (this.state.dataList && this.state.dataList.merchantCode) ||
        this.merchantCode ||
        this.state.merchantCode;
    }
    let userId =
      (this.state.dataList && this.state.dataList.userId) || api.d.user.id;
    const clerkData = await getClerkList({ merchantCode, userId });
    // console.warn('关联的名片列表：', clerkData)

    let tempClerKData = clerkData.list;
    tempClerKData.forEach((item, index) => {
      if (item.clerkId === this.state.id) {
        tempClerKData.splice(index, 1);
      }
    });

    this.setState({
      clerkList: tempClerKData,
    });
  };

  initProductAndNewsLoad = async () => {
    let { merchantCode } = this.state;
    if (!merchantCode) {
      merchantCode = this.merchantCode;
    }
    this.getClerks(merchantCode);

    const data = await getGoods(
      this.state.dataList,
      null,
      this.merchantCode,
      1
    );
    this.setState({
      hasProduct: !!data.length,
    });

    const { productName, newsName } = await getMenusName(merchantCode);
    this.setState(
      {
        productNameOfMenu: productName,
        newsNameOfMenu: newsName,
      },
      () => {
        IndexedDB.set("名片菜单名称", { productName, newsName }, this.id);
      }
    );

    if (!!data.length) {
      const menusSort = await getMenusSort(merchantCode);
      this.setState(
        {
          menusSort: menusSort,
          numColumns: menusSort === "0" ? 2 : 1, // 0': 默认商品列表在左边 ---- '1': 动态在左边
          isLoadingContent: false,
        },
        () => {
          IndexedDB.set("列表列数", { value: this.state.numColumns }, this.id);
          IndexedDB.set("列表的排序", { value: this.state.menusSort }, this.id);
        }
      );
    } else {
      this.setState(
        {
          menusSort: "1",
          numColumns: 1, // 0': 默认商品列表在左边 ---- '1': 动态在左边
          isLoadingContent: false,
        },
        () => {
          IndexedDB.set("列表列数", { value: this.state.numColumns }, this.id);
          IndexedDB.set("列表的排序", { value: this.state.menusSort }, this.id);
        }
      );
    }

    return new Promise((resolve) => {
      resolve(true);
    });
  };

  _loadProductEvent = (code) => {
    this.setState(
      {
        categoryCode: code,
      },
      this.zsLitRed.initRequestNetworkData
    );
  };

  // 商品列表
  loadProductEvent = async (pageIndex) => {
    const { dataList, categoryCode } = this.state;
    if (!dataList) return;
    try {
      const data = await getGoods(
        dataList,
        categoryCode,
        this.merchantCode,
        pageIndex
      );
      if (pageIndex === 1) {
        this.setState({
          productList: data,
        });
      }
      return new Promise((resolve) => {
        resolve(data);
      });
    } catch (e) {
      this.zsLitRed && this.zsLitRed.endRefresh();
    }
  };
  // 加载动态 根据动态类别
  _loadNews = (type) => {
    this.setState(
      {
        currentNewsType: type,
      },
      () => {
        this.zsLitRed && this.zsLitRed.initRequestNetworkData();
      }
    );
  };
  // 动态列表
  loadNewsList = async (pageIndex) => {
    try {
      const { merchantCode, currentNewsType } = this.state;
      if (pageIndex === 0) {
        pageIndex = 1;
      }
      const params = {
        merchantCode: merchantCode || this.merchantCode,
        skip: (pageIndex - 1) * 10,
        type: currentNewsType,
      };
      const _result = await api.bizUserMerchantNewListAsync(params);
      return new Promise((resolve) => {
        _result.forEach((item) => {
          item.height = idx(
            () => NewsUtil.getNewsItemViewHeight(item) + Display.w1(16),
            200
          );
        });
        resolve(_result);
      });
    } catch (e) {
      return new Promise((resolve) => {
        resolve(null);
      });
    }
  };

  judgeIsFollow = async () => {
    const data = {
      clerkData: this.state.dataList,
      clerkId: this.state.id,
    };
    const _followResult = await this.WorkCardController.getStatusOfFollow(data);
    this.setState({
      follow: _followResult,
    });
  };

  CancelSuccess = () => {
    Toast.show("取消成功", {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM,
    });
    this.setState({ follow: false });
    DeviceEventEmitter.emit("cardCollectionSuccess", null);
  };

  shareProduct = (data) => {
    this.setState({ shareShow: !this.state.shareShow, shareData: data });
  };
  // 点击事件 4 跳转直播间
  onClick = (type, data) => {
    const { isPreLook } = this.state;
    if (isPreLook) return;
    switch (type) {
      case FunctionConstant.live:
        if (!this.state.dataList) return;
        const { merchantUserId, merchantCode } = this.state.dataList;
        let navParams = {
          userId: merchantUserId || "",
          code: merchantCode || "",
        };
        if (merchantUserId && merchantCode) {
          util.QueryEnterpriseLiveBroadcastList(navParams, 1);
        }
        break;
      case FunctionConstant.share:
        if (!this.isShowWxPhoneToad()) return;
        this.shareClerkView();
        break;
      case FunctionConstant.link:
        if (!this.isShowWxPhoneToad()) return;
        this.setState({
          isShowLinkMan: !this.state.isShowLinkMan,
          popOfLinkManType: "link",
        });
        break;
      case FunctionConstant.collect:
        this.btnCollection();
        break;
      case FunctionConstant.exchange:
        if (!this.isShowWxPhoneToad()) return;
        this.setState({
          changeCard: true,
        });
        break;
      case FunctionConstant.elite:
      case FunctionConstant.colleague:
        if (this.NotApproved()) return;
        this.ClickEventJump();
        break;
      case FunctionConstant.myTeam:
        this.WorkCardController.navRoutes("MineTeam");
        break;
      case FunctionConstant.map:
        this.WorkCardController.navRoutes("PointsDetail", data);
        break;
      case FunctionConstant.groundIm:
        if (this.NotApproved()) return;
        this.navBusinessCardGroup();
        break;
      case FunctionConstant.edit:
        this.refMap && this.refMap.closeMapView();
        this.WorkCardController.navRoutes("EditClerk");
        break;
      case FunctionConstant.market:
        if (this.NotApproved()) return;
        if (!this.bannerHeight) {
          Toast.show("数据加载中...", {
            duration: Toast.durations.SHORT,
            position: Toast.positions.BOTTOM,
          });
          return;
        }
        this.zsLitRed && this.zsLitRed.scrollTo(0, this.bannerHeight); // 用this是因为这个值能够更加快的跟踪到
        break;
      case FunctionConstant.takeClerk:
        if (this.NotApproved()) return;
        this.setState({
          isShowLinkMan: !this.state.isShowLinkMan,
          popOfLinkManType: "clerk",
        });
        break;
      case FunctionConstant.poster:
        this.WorkCardController.navRoutes("DailyPosterList");
        break;
      case FunctionConstant.miniProgrammer:
        var dataList = this.state;
        if (
          api.d.wechatRouteStorage &&
          dataList &&
          dataList.merchantCode &&
          api.d.wechatRouteStorage[
            dataList.merchantCode + "businessCardDetail"
          ] &&
          api.d.wechatRouteStorage[dataList.merchantCode + "businessCardDetail"]
            .userName
        ) {
          util.jumpWechatIndicate(
            api.d.wechatRouteStorage[
              dataList.merchantCode + "businessCardDetail"
            ]
          );
        }
        break;
      default:
        break;
    }
  };
  isShowWxPhoneToad = () => {
    if (this.state.isShowWxPhone) return true;
    if (this._getStatusOfIsShowWxPhone(this.state.dataList)) return true;
    Toast.show("该名片企业设置了不可相互查看名片", {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM,
    });
    return false;
  };
  ClickEventJump = () => {
    if (
      api.d.user &&
      (api.d.user.merchantTypeStatus ==
        MerchantTypeConstant.MERCHANT_STATUS_PSAA ||
        api.d.user.merchantTypeStatus ==
          MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) &&
      api.d.user.merchantCode == this.state.dataList.merchantCode
    ) {
      this.openView("IMMerchantClerksManager", {
        data: this.state.dataList,
        showHead: true,
      });
    } else {
      this.openView("IMMerchantClerksManager", {
        data: this.state.dataList,
        showHead: false,
      });
    }
  };

  // 企业同事或者旗下精英跳转列表
  NotApproved = () => {
    this.WorkCardController.notApproved();
  };

  navBusinessCardGroup = () => {
    const { dataList } = this.state;
    // 在群里的身份
    let groupIdentity = 1; //0=群主，1=成员
    if (
      api.d.user &&
      (api.d.user.merchantTypeStatus ==
        MerchantTypeConstant.MERCHANT_STATUS_PSAA ||
        api.d.user.merchantTypeStatus ==
          MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) &&
      api.d.user.merchantCode == this.state.dataList.merchantCode
    ) {
      groupIdentity = 0;
    } else {
      groupIdentity = 1;
    }
    // 多企业群暂时隐藏
    imUtil.pushGroupCard(
      groupIdentity,
      {
        ...dataList,
        ...{
          groupId: this.groupId,
          customMessage: this.小程序要的名片签名参数,
        },
      },
      (callBackData) => {
        if (callBackData && callBackData.type) {
          this.groupCallBackData = callBackData;
          if (callBackData.type == "list") {
            if (this.groupsPopUpselected) {
              let data = {
                showAlert: true,
                groups: callBackData.list,
              };
              this.groupsPopUpselected.openAlert(data);
            }
          } else if (callBackData.type == "create") {
            if (this.groupPopupRef) {
              let params = {
                title: "暂无企业群",
                content: "是否创建企业群",
                showAlert: true,
              };
              this.groupPopupRef.openAlert(params);
            }
          } else if (callBackData.type == "apply") {
            if (this.groupPopupRef) {
              let params = {
                title: "温馨提示",
                content: "您还未入群，申请加入群！",
                showAlert: true,
              };
              this.groupPopupRef.openAlert(params);
            }
          } else if (callBackData.type == "loading") {
            this.setState({ status: "loading" });
          } else if (callBackData.type == "successful") {
            this.setState({ status: "content" });
          } else if (callBackData.type == "failure") {
            this.setState({ status: "content" });
          }
        }
      }
    );
  };

  // 跳转到企业
  openMerchant = () => {
    const { isPreLook } = this.state;
    if (isPreLook) return;
    if (
      this.state.merchantData &&
      this.state.merchantData.code != "temporary"
    ) {
      const merchantCode = this.state.merchantData.code;
      if (merchantCode) {
        const params = {
          ...this.state.merchantData,
          defSelectPageName: "MerchantNews",
          fromClerkStyle: true,
        };
        util.touchRouterWechat(merchantCode, "home", params);
      } else {
        this.openView("GuideRealEstate", {
          code: merchantCode || this.merchantCode,
          defSelectPageName: "MerchantNews",
          fromClerkStyle: true,
        });
      }
    }
  };

  // 分享前截图作为卡片
  shareClerkView = () => {
    const { dataList } = this.state;
    let clerkStatus = util.clerkStatus(dataList);
    if (!clerkStatus.accept) {
      if (clerkStatus.discript) {
        Toast.show(clerkStatus.discript + "，暂不能分享", {
          duration: Toast.durations.SHORT,
          position: Toast.positions.CENTER,
        });
      } else {
        Toast.show("名片状态失效，暂不能分享", {
          duration: Toast.durations.SHORT,
          position: Toast.positions.CENTER,
        });
      }
      return;
    }
    this.clerkShareName = getTitleOfShare(dataList);
    this.clerkImgUrl = getCoverOfShare(dataList);
    if (!this.getClerkCoverSuccess) {
      Toast.show("请重新编辑该名片。", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
      return;
    }
    if (!this.clerkView) return;
    captureRef(this.clerkView, captureConfig())
      .then((uri) => {
        if (Platform.OS === "ios") {
          this.clerkImgUrl = "file:///" + uri;
        } else {
          this.clerkImgUrl = uri;
        }
        if (this.SignContextRef) {
          this.SignContextRef.submitBlessing();
        } else {
          this.setState({ shareClerkShow: true });
        }
      })
      .catch((error) => {
        if (this.SignContextRef) {
          this.SignContextRef.submitBlessing();
        } else {
          Toast.show("网络状态有问题，请稍后再试！", {
            duration: Toast.durations.SHORT,
            position: Toast.positions.CENTER,
          });
        }
      });
  };
  deleteClerk = () => {
    this.setState({ showLine: false });
    util.AlertDialog("提示", "是否要删除该名片", this.confirmDel);
  };
  confirmDel = async () => {
    this.setState({ status: "loading" });
    try {
      await this.WorkCardController.confirmDel();
      util.leaveGroupManager(this.groupId);
    } catch (e) {
    } finally {
      this.setState({ status: "content" });
      DeviceEventEmitter.emit("NavView", { func: "pop" });
      DeviceEventEmitter.emit("EnterPriseClerkDelete");
    }
  };

  showList = () => {
    const { isPreLook } = this.state;
    if (isPreLook) return;
    if (!this.isMind) return;
    if (this.state.showLine) {
      if (this.animateLineView) {
        this.animateLineView.destory();
      }
      this.setState({ showLine: !this.state.showLine });
    } else {
      this.setState({ showLine: !this.state.showLine });
    }
  };
  openQrCode = () => {
    this.setState({ showLine: false });
    DeviceEventEmitter.emit("NavView", {
      func: "navigate",
      name: "MerchantClerkQrcode",
      options: { data: this.state.dataList },
    });
  };
  openImage = () => {
    const { dataList } = this.state;
    if (dataList && dataList.headimg) {
      this.openView("MediaPageView", { list: [dataList.headimg], index: 0 });
    }
  };

  _onScroll = (event) => {
    const yy = event.nativeEvent.contentOffset.y;
    if (yy < 80) {
      if (this._refHeader) {
        this._refHeader.setNativeProps({
          style: {
            opacity: yy * 0.02,
          },
        });
        if (this._refHeadSelft) {
          this._refHeadSelft.setStatusColor(false);
        }
      }
    } else if (yy > 80) {
      if (this._refHeader) {
        this._refHeader.setNativeProps({
          style: {
            opacity: 1,
          },
        });
      }
      if (this._refHeadSelft) {
        this._refHeadSelft.setStatusColor(true);
      }
    }
  };

  submit = () => {
    const { styleId } = this.state.dataList;
    let isAuthName = isAuthority(styleId, this.state.merchantInfo.merchantType);
    if (isAuthName) {
      this.setState({
        isCardPop: true,
        popContent: isAuthName,
      });
      return;
    }
    api.clerk_mine_info(this.state.dataList, this.submitSuccess, () => {
      this.setState({ status: "content" });
      this.exitView();
      DeviceEventEmitter.emit("MerchantClerkEdit");
      Toast.show("名片编辑失败", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
    });
  };

  submitSuccess = (status, resultCode, message, data) => {
    this.setState({ status: "content" });
    Toast.show("名片编辑成功！", {
      duration: Toast.durations.SHORT,
      position: Toast.positions.CENTER,
    });
    this.selectNavAfterSave();
    DeviceEventEmitter.emit("MerchantClerkEdit");
  };
  selectNavAfterSave = () => {
    const { styleType, merchantCode, blessingid } = this.state.dataList;
    const { id, userId } = this.state.merchantInfo;
    this.changeView("WorkCard", {
      id: id,
      merchantCode: merchantCode,
      userId: userId,
    });
  };
  // 复制骚操作
  handleClipboard = (value) => {
    if (!this.isShowWxPhoneToad()) return;
    Clipboard.setString(value);
    Toast.show("已复制", {
      duration: Toast.durations.SHORT,
      position: Toast.positions.CENTER,
    });
  };
  // router
  navUpdate = () => {
    util.merchantUpgradePage();
  };
  // apis
  // 1、获取该企业的动态
  apiGetMerchantNews = () => {
    this.refMerchantNews && this.refMerchantNews.apiGetMerchantNews();
  };
  // 4、获取旗下精英人数
  apiGetCountByParentUser = async (d) => {
    const data = await getCountOfParentUser(d);
    this.setState({
      countParent: data || 0,
    });
  };

  // 点击 名片收藏
  btnCollection = async () => {
    const data = {
      follow: this.state.follow,
      clerkData: this.state.dataList,
    };
    const _resulte = await this.WorkCardController.handleFollowClerk(data);
    this.setState({
      follow: _resulte,
    });
  };

  selectChange = async (data) => {
    try {
      const { userId, id, merchantCode = "temporary" } = data;
      const currentClerk = this.state.dataList;
      const params = {
        hisMerchantCode: currentClerk.merchantCode,
        hisClerkId: currentClerk.id,
        hisUserId: currentClerk.userId,
        clerkId: id,
        merchantCode,
        userId,
      };
      const exchangeResult = await exchangeClerkApply(params);
      if (!exchangeResult) {
        throw "提出交换名片失败";
      }
      Toast.show("提出交换名片成功", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
      this.setState({ changeCard: false, status: "content" });
    } catch (e) {
      Toast.show(e, {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
    }
  };
  _bannerLayout = (e) => {
    let { height } = e.nativeEvent.layout;
    this.setState({
      bannerHeight: height,
    });
    this.bannerHeight = height;
    IndexedDB.set("名片头部高度", { value: height }, this.id);
  };
  _stickyLayout = (e) => {
    let { height } = e.nativeEvent.layout;
    this.setState({
      stickContentShrinkHeight: height,
    });
    IndexedDB.set("名片动态列表头部高度", { value: height }, this.id);
  };
  _stickyContent = () => {
    const {
      dataList,
      currentTime,
      id,
      merchantData,
      numColumns,
      merchantCode,
    } = this.state;
    let merchantBg = null;
    if (merchantData && merchantData.bgUrls && merchantData.bgUrls.length > 0) {
      merchantBg = api.toSource(merchantData.bgUrls[0]);
    }

    const intro = (merchantData && merchantData.intro) || "";
    const merchantNewsData = {
      data: dataList,
      currentTime,
      id,
      merchantBg,
      intro,
      bShow: true,
    };
    const heightStyles = numColumns === 2 ? { height: 0 } : {};
    return (
      <View style={heightStyles}>
        <View onLayout={this._stickyLayout}>
          <WorkDetail
            getWrokDetailHeight={(height) => {
              this.setState({
                workDetailHeight: height,
              });
            }}
            {...merchantNewsData}
          />
        </View>

        <NewsCategory
          loadNews={this._loadNews}
          merchantCode={merchantCode || this.merchantCode}
        />
      </View>
    );
  };
  // ⬇️ 头部滑动区域
  _renderHeader = () => {
    const {
      dataList,
      numColumns,
      productNameOfMenu,
      newsNameOfMenu,
      menusSort,
    } = this.state;
    if (dataList && dataList.length == 0) {
      return <View />;
    }
    const { linkUrl, shareUrl, liveUrl } = templateByTypeToBusiness({
      type: dataList.styleId,
    });
    let stickyChildrenName = [
      {
        name: productNameOfMenu,
        num: 2,
      },
      {
        name: newsNameOfMenu,
        num: 1,
      },
    ];
    if (menusSort === "1") {
      stickyChildrenName = [
        {
          name: newsNameOfMenu,
          num: 1,
        },
        {
          name: productNameOfMenu,
          num: 2,
        },
      ];
    }

    return (
      <React.Fragment>
        <View onLayout={this._bannerLayout}>
          {this.backgroundImageView()}
          {/* 界面脑袋 */}
          {this.titleBarView()}
          {this.baseView()}
          {/* todo: 截图专用?为什么不直接使用上面的那个呢？ */}
          {this.ClerkCoverView(linkUrl, shareUrl)}
          {/*  智控总店相关组件 以及名片签名 */}
          {this.IntelligentControlView()}
          {/* 直播组件 */}
          {this.liveCellView(liveUrl)}
        </View>
        {this.state.isShowHeader && this.state.hasProduct ? (
          <StickyButton
            children={stickyChildrenName}
            onPress={(e, index) => {
              if (this.state.numColumns === e) return;
              this.setState({
                numColumns: e,
                status: "loading",
              });
              this.zsLitRed && this.zsLitRed.switchTags(index);
            }}
          />
        ) : null}
        <GoodsListTypes
          merchantCode={this.state.merchantCode || this.merchantCode}
          hidden={numColumns === 1}
          dataList={this.state.dataList}
          loadProductEvent={this._loadProductEvent}
        />
      </React.Fragment>
    );
  };

  backgroundImageView = () => {
    const { styleType } = this.state.dataList;
    let bgSkinUrl =
      api.toSource(this.state.dataList.bgskinUrl) ||
      require("./detail/images/background_blue2.png");
    if (styleType !== "business") {
      bgSkinUrl = require("./detail/images/background_blue2.png");
    }
    return (
      <Image
        resizeMode={"cover"}
        style={[
          styles.absolute,
          {
            backgroundColor: "white",
            width: this.screenW,
            height: Display.w1(220),
            zIndex: 0,
            top: 0,
            left: 0,
          },
        ]}
        source={bgSkinUrl}
      />
    );
  };

  titleBarView = () => {
    const { dataList } = this.state;
    const merchantName = dataList.merchantName
      ? dataList.merchantName
      : "商务名片";
    let rightView = null;
    if (
      api.d.user &&
      dataList.userId &&
      api.d.user.id &&
      dataList.userId == api.d.user.id &&
      this.isMind
    ) {
      rightView = (
        <TouchableOpacity
          style={[
            styles.centerView,
            { width: Display.w1(80), padding: Display.w1(15) },
          ]}
          onPress={this.showList}
        >
          <Image
            style={{ width: Display.w1(24), height: Display.w1(24) }}
            source={require("../img/card/icon_top_more.png")}
          />
        </TouchableOpacity>
      );
    }
    return (
      <TitleBar
        ref={(ref) => (this.navBar = ref)}
        leftView={
          <View style={{ width: Display.w1(80) }}>
            {this.getBackView("bgWhite")}
          </View>
        }
        titleView={util.filter365Name(merchantName)}
        rightView={rightView}
        titleColor={"#ffffff"}
        statusBarIsWhite={true}
        backgroundColor={"transparent"}
      />
    );
  };

  backHandle = async () => {
    this.SignContextController = new SignContextController({
      data: this.state.dataList,
    });
    if (this.SignContextController.isChangedSignContext()) {
      this.exitView();
      return;
    }

    this.SignContextController.backHandle(this.exitView);
  };

  baseView = () => {
    const { dataList, merchantInfo } = this.state;
    const dataitem = dataList;
    const { collectUrl, activeCollectUrl } = templateByTypeToBusiness({
      type: dataitem.styleId,
    });
    const { mainColor, copyFont, copyBgColor, enterBgColor } =
      templateFontColor({
        type: dataitem.styleId,
        clerkType: dataitem.styleType,
      });
    let clerkSkinUrl =
      dataitem.styleId && CLERK_TYPE.includes(dataitem.styleId)
        ? api.toSource(`${dataitem.clerkskinUrl}`)
        : require("./detail/images/background_blue.png");

    if (dataitem.styleType !== "business") {
      clerkSkinUrl = require("./detail/images/background_blue.png");
    }

    const addr =
      dataitem.merchantAddr ||
      dataitem.addr ||
      (merchantInfo && merchantInfo.merchantAddr);
    const ClerkCardData = {
      clerkData: dataList,
      isShowWxPhone: this.state.isShowWxPhone,
      isMind: this.isMind,
      isPreLook: this.state.isPreLook,
      mainColor,
      clerkSkinUrl,
      enterBgColor,
      openimage: this.openImage,
      userBaseData: {
        copyFont,
        copyBgColor,
        addr,
        handleNavLocationFullScreen: () => {
          this.openView("LocationFullScreen", {
            location: {
              lng: this.state.merchantData.lng,
              lat: this.state.merchantData.lat,
              addr: this.state.merchantData.addr,
              name: this.state.merchantData.name,
            },
          });
        },
        handleClipboard: this.handleClipboard,
      },
      nvaMerchantData: {
        handleNavMerchant: this.openMerchant,
      },
      cllectData: {
        handleColoctClerk: () => this.onClick("收藏名片"),
        collectUrl: this.state.follow ? activeCollectUrl : collectUrl,
        mainColor,
        follow: this.state.follow,
      },
      clerkList: this.state.clerkList,
      isShowOggle: this.state.clerkList && !!this.state.clerkList.length,
    };

    return (
      <View
        style={{
          padding: Display.w1(15),
          width: constant.WINDOW.width,
          backgroundColor: "transparent",
          position: "relative",
        }}
      >
        <ClerkCard {...ClerkCardData} />
        <MenueSwiper
          onPressIn={() => {
            this.setState({
              ZSListScrollEnabled: false,
            });
          }}
          hasProduct={this.state.hasProduct}
          onPressOut={() => {
            this.setState({
              ZSListScrollEnabled: true,
            });
          }}
          clerkApplyCount={this.state.clerkApplyCount}
          isMind={this.isMind}
          clerkInfo={dataitem}
          handle={this.onClick}
        />
      </View>
    );
  };
  signView = () => {
    const { dataList } = this.state;
    if (!util.isEmptyByObject(dataList)) return null;

    return (
      <SignContext
        initDefaultSign={this.customMessage}
        ref={(ref) => {
          this.SignContextRef = ref;
        }}
        addNoteCallBack={(data) => {
          this.noteData = data;
          if (data && data.content) {
            this.clerkShareName = data.content;

            this.小程序要的名片签名参数 = data.content;
          }
          this.setState({ shareClerkShow: true });
        }}
        clerkId={this.id}
        data={dataList}
        userId={dataList.userId}
      />
    );
  };

  ClerkCoverView = (linkUrl, shareUrl) => {
    const { dataList } = this.state;
    return (
      <ClerkCover
        getClerKBgSuccess={this.getClerKBgSuccess}
        dataitem={dataList}
        dataList={dataList}
        getClerkView={(e) => (this.clerkView = e)}
        linkUrl={linkUrl}
        shareUrl={shareUrl}
      />
    );
  };

  getClerKBgSuccess = () => {
    this.getClerkCoverSuccess = true;
  };

  IntelligentControlView = () => {
    const dataitem = this.state.dataList;
    const { flagUrl, partnerNumberColor } = templateByTypeToBusiness({
      type: dataitem.styleId,
    });
    const mainMerchantCode =
      dataitem.merchantType === "mainStore"
        ? dataitem.merchantCode
        : dataitem.mainMerchantCode;
    const clerkId = dataitem.id;
    const live = (dataitem && dataitem.live) || 0;

    if (!this.state.isShowHeader) return null;

    return (
      <React.Fragment>
        <CellByStrip
          styleId={dataitem.styleId}
          styleType={dataitem.styleType}
          isShow={
            ![
              "mainStore",
              "branchStore",
              CheckinConstant.personal365,
              CheckinConstant.personal365store,
            ].includes(dataitem.merchantType)
          }
          flagUrl={flagUrl}
          partnerNumberColor={partnerNumberColor}
          live={live}
          countParent={
            !this.isMind &&
            this.state.otherRole < 0 &&
            this.state.countParent <= 20
              ? "1-20"
              : this.state.countParent
          }
        />

        {["mainStore", "branchStore"].includes(dataitem.merchantType) ? (
          <MainStoreExtra
            merchantCode={mainMerchantCode}
            type={dataitem.styleId}
            countParent={this.state.countParent}
          />
        ) : null}
        {this.signView()}
        {["mainStore", "branchStore"].includes(dataitem.merchantType) ? (
          <MapInWebVIew
            ref={(ref) => (this.refMap = ref)}
            navRouter={(e) => this.onClick("智控地图", e)}
            getEchantShowState={() => {}}
            styleId={dataitem.styleId}
            code={mainMerchantCode}
            clerkId={clerkId}
          />
        ) : null}
      </React.Fragment>
    );
  };
  liveCellView = (liveUrl) => {
    const { dataList, merchantData } = this.state;
    let live = dataList && dataList.live;
    const merchantHead = merchantData && api.toSource(merchantData.headimg);
    return (
      <LiveCellView
        handleFun={this.onClick}
        isShow={live == 1}
        liveIcon={liveUrl}
        merchantHead={merchantHead}
      />
    );
  };

  // ⬇️ 主体
  renderContentView = () => {
    const { dataList } = this.state;
    if (dataList && dataList.length == 0) {
      return null;
    }

    return (
      <React.Fragment>
        {this.mainView()}
        {/* 悬浮的title */}
        {this.absoluteHeaderTitleView()}
        {/* 分享模块 */}
        {this.ShareModuleView()}
        {/* 邀请合伙人 */}
        {this.ShareInvitationStaffView()}
        {/* 名片预览的按钮 */}
        {this.preLookView()}
        {/* 交换名片列表 */}
        {this.changeCardView()}
        {/* 弹框提示，没有选择该模版的提示Toast */}
        {this.CardPopView()}
        {/* 拨打电话, 保存到通讯录 */}
        {this.bottomPopView()}
        {/* 弹出的主要操作功能 */}
        {this.SuspensionButtonView()}
        {this.groupsPopupWindow()}
        {this.groupPopupWindow()}
        {/* 拍名片选择相册的预览图 */}
        {this.拍名片选择相册的预览图()}
      </React.Fragment>
    );
  };

  mainView = () => {
    let { menusSort, numColumns, isLoadingContent } = this.state;

    let children = [
      {
        renderItem: this.productView,
        requestNetworkData: this.loadProductEvent,
      },
      {
        renderItem: this.newsItemView,
        requestNetworkData: this.loadNewsList,
      },
    ];
    let currentUrl = this.loadProductEvent;
    if (menusSort === "1") {
      currentUrl = this.loadNewsList;
      children = [
        {
          renderItem: this.newsItemView,
          requestNetworkData: this.loadNewsList,
        },
        {
          renderItem: this.productView,
          requestNetworkData: this.loadProductEvent,
        },
      ];
    }

    return (
      <ZSList
        ref={(ref) => (this.zsLitRed = ref)}
        type={"waterfallList"}
        renderHeader={this._renderHeader}
        stickyContent={this._stickyContent}
        stickContentShrinkHeight={Math.abs(this.state.stickContentShrinkHeight)}
        shrinkHeight={Math.abs(this.state.bannerHeight - Display.w1(76))}
        requestNetworkData={currentUrl}
        onScroll={this._onScroll}
        numColumns={numColumns}
        children={children}
        isLoadingContent={isLoadingContent}
        onRefreshCallBackFunction={() => this.initLoad(true)}
        itemOfferLeft={numColumns === 1 ? 0 : Display.w1(16)}
        callbackRequestNetworkVoid={() =>
          this.setState({
            status: "content",
          })
        }
        scrollEnabled={this.state.ZSListScrollEnabled}
      />
    );
  };
  getIsMind = () => {
    const dataitem = this.state.dataList;
    return (
      api.d.user &&
      dataitem &&
      dataitem.userId &&
      api.d.user.id &&
      dataitem.userId == api.d.user.id &&
      this.isMind
    );
  };
  absoluteHeaderTitleView = () => {
    return (
      <HeaderTitle
        isShowRight={this.getIsMind()}
        showList={this.showList}
        name={this.state.dataList.merchantName}
        handleBack={this.backHandle}
        onRef={(ref) => {
          this._refHeadSelft = ref;
        }}
        headerRef={(e) => (this._refHeader = e)}
      />
    );
  };
  ShareModuleView = () => {
    const { dataList, shareClerkShow, productList } = this.state;
    if (!dataList && !shareClerkShow) return;

    const { headimg, userId, id, userCode, merchantCode } = dataList;
    let bottomArray = ["名片商城", "微信", "朋友圈", "链接"];
    let exterArray = ["海报"];
    if (productList && productList.length > 0) {
      bottomArray = [...bottomArray, ...exterArray];
    }
    return (
      <ShareModule
        titleString={this.clerkShareName}
        imgUrl={this.clerkImgUrl}
        headImg={headimg || this.clerkImgUrl}
        isShow={shareClerkShow}
        userId={userId}
        height={this.screenH}
        type={"clerk"}
        data={dataList}
        extraData={{
          id: id,
          extendId: this.noteData && (this.noteData.noteId || null),
          userCode: userCode,
          cover: this.noteData && (this.noteData.switchStatus || 0),
          dataList: dataList,
          codeString: merchantCode || null,
          customMessage: this.小程序要的名片签名参数,
        }}
        merchantCode={merchantCode}
        bottomArray={bottomArray}
        cancle={() => this.setState({ shareClerkShow: false })}
      />
    );
  };

  is365 = () => {
    return (
      this.state.dataList &&
      this.state.dataList.merchantType === CheckinConstant.personal365
    );
  };

  is365小店 = () => {
    return (
      this.state.dataList &&
      this.state.dataList.merchantType === CheckinConstant.personal365store
    );
  };

  ShareInvitationStaffView = () => {
    const { dataList, shareInvitation } = this.state;
    if (!this.isMind || !dataList) return null;
    if (this.is365() || this.is365小店()) return null;

    const {
      styleId,
      status,
      role,
      merchantCode,
      merchantBgUrls,
      merchantName,
    } = dataList;

    const merchantBg =
      merchantBgUrls &&
      merchantBgUrls.length > 0 &&
      util.resizeImg(merchantBgUrls[0], 500, 400, "fill");
    const titleString =
      (merchantName && `${merchantName},诚邀您的加入！`) || "";

    const curStyleId = dataList.styleType !== 'business'? 'card_blue': styleId
    const iconColor = templateIconBgColor(curStyleId);
    return (
      <React.Fragment>
        {status != 2 && role && (role === 1 || role === 2) ? (
          <PanResponderButton onPress={press.onPress(this.btnInvateSalesMan)}>
            <View
              style={[
                styles.centerView,
                {
                  width: Display.w1(54),
                  height: Display.w1(54),
                  borderRadius: Display.w1(27),
                  backgroundColor: iconColor.bgColor,
                },
              ]}
            >
              <TextView
                style={[
                  {
                    fontSize: 14,
                    fontStyle: "italic",
                    color: iconColor.iconColor,
                    fontWeight: '900',
                  },
                ]}
              >
                邀请
              </TextView>
              <TextView
                style={[
                  {
                    fontSize: 14,
                    fontStyle: "italic",
                    fontWeight: '900',
                    color: iconColor.iconColor,
                  },
                ]}
              >
                合伙人
              </TextView>
            </View>
          </PanResponderButton>
        ) : null}
        {shareInvitation &&
        merchantCode &&
        merchantBg &&
        role &&
        !this.is365() ? (
          <TouchableOpacity
            style={[
              styles.absolute,
              {
                height: this.screenH,
                width: this.screenW,
                backgroundColor: "#40404070",
              },
            ]}
            mOpacity={1}
            onPress={() => {
              this.setState({ shareInvitation: false });
            }}
          >
            <View
              style={[
                styles.absolute,
                { width: constant.WINDOW.width, bottom: 0 },
              ]}
            >
              <ShareInvitationStaff
                codeString={merchantCode}
                titleString={titleString}
                onPress={() => {
                  this.setState({ shareInvitation: false });
                }}
                imgUrl={merchantBg}
                role={role}
                type="merchant_clerk"
                id={merchantCode}
                userId={api.d.user.id}
              />
            </View>
          </TouchableOpacity>
        ) : null}
      </React.Fragment>
    );
  };
  preLookView = () => {
    const { isPreLook } = this.state;
    if (!isPreLook) return;
    return (
      <View
        style={[
          styles.line,
          styles.justifyAround,
          styles.middle,
          styles.absolute,
          {
            width: constants.window.width,
            height: Display.w1(70),
            bottom: 0,
            left: 0,
          },
        ]}
      >
        {/* {
          Platform.OS === 'ios' ? null :
            <ButtonSubmit
              borderColor={global_mainColor.mainColor} textColor={"#ffffff"} borderWidth={1} type={'small'}
              height={Display.w1(40)} borderRadius={20}
              backgroundColor={global_mainColor.mainColor} borderRadius={22} onPress={this.exitView}
              label={"返回编辑"} />
        } */}
        <ButtonSubmit
          borderColor={global_mainColor.mainColor}
          textColor={"#ffffff"}
          borderWidth={1}
          type={"small"}
          height={Display.w1(40)}
          borderRadius={20}
          backgroundColor={global_mainColor.mainColor}
          borderRadius={22}
          onPress={this.exitView}
          label={"返回编辑"}
        />

        <ButtonSubmit
          borderColor={global_mainColor.mainColor}
          textColor={"#ffffff"}
          borderWidth={1}
          type={"large"}
          height={Display.w1(40)}
          borderRadius={20}
          backgroundColor={global_mainColor.mainColor}
          borderRadius={22}
          onPress={this.submit}
          label={"保存"}
        />
      </View>
    );
  };
  // 交换名片列表
  changeCardView = () => {
    const { changeCard } = this.state;
    if (!changeCard) return;

    return (
      <View
        style={[
          {
            position: "absolute",
            backgroundColor: "#000000A0",
            borderRadius: 6,
            width: constant.WINDOW.width,
            height: this.screenH,
          },
        ]}
      >
        <View
          style={[
            styles.centerView,
            {
              width: constant.WINDOW.width,
              height: constant.WINDOW.height,
            },
          ]}
        >
          <MerchantClerkCollection
            onSelect={this.selectChange}
            onCancel={() => {
              this.setState({ changeCard: false });
            }}
          ></MerchantClerkCollection>
        </View>
      </View>
    );
  };
  CardPopView = () => {
    const { popContent, isCardPop, isLoginUserCompany, tagCodeBig } =
      this.state;
    return (
      <CardPop
        content={popContent}
        isShow={isCardPop}
        isMine={isLoginUserCompany}
        handleUpdate={this.navUpdate}
        isOfficial={tagCodeBig}
        onClick={() => {
          this.setState({ isCardPop: false });
        }}
      />
    );
  };
  getStatusLoding = () => {
    this.setState({
      status: "loading",
    });
  };

  getStatusContent = () => {
    this.setState({
      status: "content",
    });
  };
  bottomPopView = () => {
    return (
      <PopOfLinkMan
        getSoures={(e) =>
          this.setState({
            proImage: e.proImage,
            loadingHint: e.loadingHint,
          })
        }
        getStatusLoding={this.getStatusLoding}
        getStatusContent={this.getStatusContent}
        type={this.state.popOfLinkManType}
        data={this.state.dataList}
        isShow={this.state.isShowLinkMan}
      />
    );
  };

  拍名片选择相册的预览图 = () => {
    if (!this.state.proImage) return null;
    const uri =
      Platform.OS === "ios"
        ? `file:///${this.state.proImage}`
        : this.state.proImage;
    return (
      <View
        style={[
          styles.absolute,
          styles.centerView,
          {
            zIndex: 9999,
            width: constant.WINDOW.width,
            height: constant.WINDOW.height,
          },
        ]}
      >
        <Image
          style={{ width: Display.w1(300), height: Display.w1(400) }}
          source={{ uri: uri }}
        />
      </View>
    );
  };

  SuspensionNavRouters = (e) => {
    this.WorkCardController.navRoutes(e);
  };

  SuspensionButtonView = () => {
    const { showLine, dataList } = this.state;
    if (!showLine) return;

    let clerkValid = false;
    let ckerkStatus = util.clerkStatus(dataList);
    if (ckerkStatus.accept) {
      clerkValid = true;
    }
    const SuspensionButtonData = {
      clerkValid,
      openQrCode: () => this.SuspensionNavRouters("qrCode"),
      navIMCollection: () => this.SuspensionNavRouters("IMCollection"),
      navEditClerk: () => this.onClick("名片编辑"),
      deleteClerk: this.deleteClerk,
      screenH: this.screenH,
      callback: () => {
        this.setState({ showLine: false });
      },
    };
    return <SuspensionButton {...SuspensionButtonData} />;
  };

  productView = (item, index) => {
    const { dataList } = this.state;
    if (!dataList) return null;

    const isMineClerk = api.d.user && dataList.userId == api.d.user.id;
    const parentUserId = dataList.parentUserId;
    const isParent =
      dataList.parentUserId &&
      api.d.user &&
      api.d.user.id == dataList.parentUserId;
    const clerk_node = dataList.userCode;
    const role = dataList.role;
    const clerkId = dataList.clerkId;
    const merchantCode = dataList.merchantCode;
    const propsData = {
      clerk_node,
      isParent,
      isMineClerk,
      parentUserId,
      role,
      clerkId,
      merchantCode,
    };

    return (
      <MerchantClerkProductItem
        data={item}
        index={index}
        clerkData={dataList}
        {...propsData}
        onPressShare={this.shareProduct}
      />
    );
  };

  newsItemView = (item, index) => {
    return (
      <MerchantNewsItem
        data={item}
        newKey={index}
        bInClerkPage={this.isOneShelfStore}
        onPressTop={this._onPressTop}
        onPressClerkShow={this._onPressClerkShow}
      />
    );
  };
  _onPressTop = async ({ data }) => {
    if (data.syncId) {
      Toast.show("该动态为总店同步过来的", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
      return;
    }
    this.setState({
      status: "loading",
    });
    try {
      await putTopInNews({ id: data.id });
      this.zsLitRed && this.zsLitRed.initRequestNetworkData();
    } catch (e) {
    } finally {
      this.setState({ status: "content" });
    }
  };
  _onPressClerkShow = async ({ data }) => {
    if (data.syncId) {
      Toast.show("该动态为总店同步过来的", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
      return;
    }
    await cancelShowNewInClerk({ id: data.id });
    this.zsLitRed && this.zsLitRed.initRequestNetworkData();
  };

  _onLayout = (e) => {
    let { width, height } = e.nativeEvent.layout;
    this.screenH = height;
    this.width = width;
    this.isShowPop = true;
  };

  groupsPopupWindow = () => {
    return (
      <GroupsPopUpselected
        ref={(ref) => {
          this.groupsPopUpselected = ref;
        }}
        groupList={this.groupList}
        callbackPopUp={(groupId) => {}}
      />
    );
  };

  groupPopupWindow = () => {
    return (
      <GroupPopupWindow
        ref={(ref) => {
          this.groupPopupRef = ref;
        }}
        onPressSure={() => {
          if (this.groupCallBackData && this.groupCallBackData.type) {
            if (this.groupCallBackData.type == "list") {
            } else if (this.groupCallBackData.type == "create") {
              if (
                api.d.user &&
                (api.d.user.merchantTypeStatus ==
                  MerchantTypeConstant.MERCHANT_STATUS_PSAA ||
                  api.d.user.merchantTypeStatus ==
                    MerchantTypeConstant.MERCHANT_STATUS_PASTDUE)
              ) {
                this.openView("IMSelectInvitedMerchants", {
                  pageType: "create",
                  returnCallback: () => {
                    // console.warn('jinlai')
                  },
                });
              } else {
                Toast.show("您还未入驻企业，请入驻", {
                  duration: Toast.durations.SHORT,
                  position: Toast.positions.BOTTOM,
                });
              }
            } else if (this.groupCallBackData.type == "apply") {
              if (
                this.groupCallBackData.item &&
                this.groupCallBackData.item.clerkId &&
                this.groupCallBackData.item.merchantCode
              ) {
                let params = {
                  merchantCode: this.groupCallBackData.item.merchantCode,
                  clerkId: this.groupCallBackData.item.clerkId,
                };
                imApi.postMultipleGroupsMerchantGroupApplyAdd(
                  params,
                  (data) => {
                    Toast.show("申请成功", {
                      duration: Toast.durations.SHORT,
                      position: Toast.positions.BOTTOM,
                    });
                  },
                  (status, resultCode, message, data) => {
                    Toast.show(message, {
                      duration: Toast.durations.SHORT,
                      position: Toast.positions.BOTTOM,
                    });
                  }
                );
              }
            }
          }
        }}
      />
    );
  };

  render = () => {
    return (
      <View
        onLayout={this._onLayout}
        style={[styles.container, { backgroundColor: "#F6F6F6" }]}
      >
        <MultiView
          loadingHint={this.state.loadingHint}
          status={this.state.status}
          renderContentView={this.renderContentView}
        />
      </View>
    );
  };
}
