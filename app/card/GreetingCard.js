import React from "react";
import NavView from "../core/NavView";
import press from "../core/press";
import {
  View,
  Dimensions,
  TouchableOpacity,
  Image,
  ImageBackground,
  Platform,
  AppState,
  ScrollView,
  Animated,
  Easing,
  DeviceEventEmitter,
  PanResponder,
} from "react-native";
import styles from "../core/styles";
import TextView from "../component/TextView";
import Display from "../core/Display";
import ArrowLeft from "../component/ArrowLeft";
import Toast from "react-native-root-toast";
import UserView from "../core/UserView";
import MusicRotate from "./MusicRotate";
import Sound from "react-native-sound";
import api from "../core/api";
import constant from "../core/constant";
import { captureRef } from "react-native-view-shot";
import util from "../core/util";
import AnimatedBottomView from "../component/AnimatedBottomView";
import MultiView from "../component/multiview";
import storage from "../core/storage";
import ClerkProductListPop from "./ClerkProductListPop";
import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBar from "../component/StatusBar";
import ShareInvitationStaff from "../ShareInvitationStaff";
import StatusBarTextColor from "../StatusBarTextColor";
import ShareModule from "../component/shareModule";
// 第二期
import ButtonSubmit from "../component/ButtonSubmit";
import constants from "../component/multiview/constants";
import radar from "../component/radar";
import PopOfLinkMan from "../pages/mainClerk/pages/detail/popOflinkMan";
import { getStatusOfIsShowWxPhone } from "../pages/mainClerk/pages/detail/assets/utils";

import JumpWechat from "./JumpWechat";
import ImageCache from "../component/ImageCache";
import PanResponderButton from "../pages/components/PanResponderButton/PanResponderButton";

const screenW = Dimensions.get("window").width;
const screenH = Dimensions.get("window").height;

class GreetingCard extends NavView {
  constructor(props) {
    super(props);
    const navigationParams = this.props.navigation.state.params;
    this.id = "";
    this.blessingid = "";
    this.merchantCode = "";
    this.groupId = "";
    this.isMind = false;
    let isLoginUserCompany = false;
    let isPreLook = false;
    let merchantInfo = null;
    let lookEachOther = 1;
    this.radarScene = "";
    this.userCode = "";
    // console.warn('GreetingCard-你都传的啥啊:', navigationParams.lookEachOther)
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
        (navigationParams.data && navigationParams.data.groupId) || "";
      isLoginUserCompany =
        navigationParams.isLoginUserCompany ||
        (navigationParams.data && navigationParams.data.isLoginUserCompany) ||
        false;
      this.blessingid = navigationParams.blessingid || "";
      isPreLook = !!navigationParams.isPreLook;
      merchantInfo = navigationParams.merchantInfo;
      lookEachOther =
        (navigationParams && navigationParams.lookEachOther) ||
        (navigationParams.data && navigationParams.data.lookEachOther) ||
        (merchantInfo && merchantInfo.lookEachOther);
      this.radarScene = navigationParams.radarScene
        ? navigationParams.radarScene
        : "";
      let userId =
        navigationParams.userId ||
        (navigationParams.data && navigationParams.data.userId) ||
        (navigationParams.merchantInfo &&
          navigationParams.merchantInfo.userId) ||
        "";

      this.isMind = userId === api.d.user.id;
      this.isOneShelfStore =
        api.d.user && api.d.user.merchantCode === this.merchantCode;
      if (navigationParams.data && navigationParams.data.userCode) {
        this.userCode = navigationParams.data.userCode;
      }
    }

    this.state = {
      status: "init",
      bShowMore: true,
      mpShowMore: false,
      cancel: false,
      ispause: true,
      data: [],
      imgUrl: "",
      boxUrl: "",
      pendantUrl: "",
      bgskinUrl: "",
      headimg: "",
      bgmUrl: "",
      username: "",
      company: "",
      position: "",
      phone: "",
      email: "",
      addr: "",
      wx: "",
      signature: "",
      id: this.id ? this.id : "",
      blessingid: this.blessingid ? this.blessingid : "",
      merchantCode: this.merchantCode ? this.merchantCode : "",
      datablessing: [],
      shareShow: false,
      animatedValue: new Animated.Value(0),
      animatedView: null,
      showLine: false,
      productisShow: false,
      blessContent: "",
      shareInvitation: false,
      isLoginUserCompany: isLoginUserCompany,
      isPreLook: isPreLook,
      merchantInfo: merchantInfo,
      productList: [],
      lookEachOther,
      isShowLinkMan: false,
    };
    this.rotateAnimated = Animated.timing(this.state.animatedValue, {
      toValue: 1,
      duration: 1000,
      easing: Easing.in,
    });
    this.screenW = Dimensions.get("window").width;
    this.screenH = Dimensions.get("window").height;

    this.bottom = Display.w1(
      Platform.OS === "ios" && this.screenH > 700 ? 160 : 130
    );
    if (
      api.d.MerchantClertInvateBtnY != null &&
      api.d.MerchantClertInvateBtnY != undefined
    ) {
      this.bottom = api.d.MerchantClertInvateBtnY;
    }

    //获取祝福语模板id
    if (this.id && !this.blessingid) {
      storage.getItem("clerkBless" + this.id, (error, str) => {
        let data = null;
        try {
          if (str) {
            data = JSON.parse(str);
          }
        } catch (e) {}
        this.blessingid = data;
        this.setState({ blessingid: data });
        this.getblessing();
      });
    }

    this.outLine = true;
  }

  componentDidMount() {
    const { isPreLook, merchantCode } = this.state;
    if (isPreLook) {
      this.setState({
        status: "content",
        data: this.props.navigation.state.params.data,
      });
      this.filterRenderData(this.props.navigation.state.params.data);
    } else {
      this.load();
    }
    this.getStormProduct(); // 判断分享是否应该出现商品
    this.getblessing();
    AppState.addEventListener("change", this._handleAppStateChange);
    //名片查看次数数据采集
    if (this.state.id) {
      api.setClerkCollect({ targetId: this.state.id });
    }

    if (merchantCode && merchantCode != "temporary") {
      api.clerk_browsingel_add(merchantCode, this.state.id);
    }
    radar.routingRecord("clerk", this.id);
    // 雷达埋点，每5秒一次
    let startTimestamp = new Date().getTime();
    this.radarCollect(startTimestamp);
  }

  componentWillUnmount() {
    this._stop();
    AppState.removeEventListener("change", this._handleAppStateChange);
    //this.exitView();
    this.outLine = false;
    this.whoosh = null;
    this.timer && clearTimeout(this.timer);
    radar.cancelRadarCollect();
  }

  componentWillMount() {
    this._panResponder = PanResponder.create({
      // 要求成为响应者,外部封装一层解决手势冲突
      onStartShouldSetPanResponder: (evt, gestureState) => true,
      onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
      onMoveShouldSetPanResponder: (evt, gestureState) => true,
      onMoveShouldSetPanResponderCapture: (evt, gestureState) => true,
      onPanResponderTerminate: (evt, gestureState) => {
        if (this.refFlatList) {
          this.refFlatList.setNativeProps({
            scrollEnabled: true,
          });
        }
        if (this.refReshControl && Platform.OS === "android") {
          this.refReshControl.setNativeProps({
            enabled: true,
          });
        }
        api.save("MerchantClertInvateBtnY", this.bottom);
      },

      onShouldBlockNativeResponder: (evt, gestureState) => {
        return true;
      },
      onPanResponderGrant: (evt, gestureState) => {
        this.lastDy = 0;
        this.touchState = false;
        if (this.refFlatList) {
          this.refFlatList.setNativeProps({
            scrollEnabled: false,
          });
        }
        if (this.refReshControl && Platform.OS === "android") {
          this.refReshControl.setNativeProps({
            enabled: false,
          });
        }
      },
      onPanResponderMove: (evt, gestureState) => {
        if (this.refInvateBtn) {
          let titleHeight =
            Platform.OS === "ios"
              ? util.iphoneStatusBarHeight()
              : Display.w(StatusBarTextColor.BAR_HEIGHT);
          var newBottom = this.bottom - (gestureState.dy - this.lastDy);
          //不超出顶部
          if (this.screenH - newBottom - Display.w1(70) - titleHeight < 0) {
            return;
          }
          //不超出底部
          if (newBottom < 0) {
            return;
          }
          this.bottom = newBottom;

          this.refInvateBtn.setNativeProps({
            style: { bottom: this.bottom },
          });
          this.lastDy = gestureState.dy;
        }
        // 如果累计的移动距离小于5 则表示没移动
        if (gestureState.dy < 5 && gestureState.dy > -5) {
          this.touchState = false;
        } else {
          this.touchState = true;
        }
      },
      onPanResponderTerminationRequest: (evt, gestureState) => true,
      onPanResponderRelease: (evt, gestureState) => {
        if (this.refFlatList) {
          this.refFlatList.setNativeProps({
            scrollEnabled: true,
          });
        }
        if (this.refReshControl && Platform.OS === "android") {
          this.refReshControl.setNativeProps({
            enabled: true,
          });
        }
        //点击操作
        if (!this.touchState) {
          this.btnInvateSalesMan();
        }
        api.save("MerchantClertInvateBtnY", this.bottom);
      },
    });
  }

  radarCollect = (startTimestamp) => {
    if (
      this.merchantCode &&
      this.merchantCode != "" &&
      this.id &&
      this.id != "" &&
      startTimestamp &&
      api.d.user &&
      api.d.user.id
    ) {
      let currentTimestamp = new Date().getTime();
      let params = {};
      params.merchantCode = this.merchantCode;
      params.userId = api.d.user && api.d.user.id ? api.d.user.id : "";
      params.clerkId = this.id;
      (params.visitor = "app" + currentTimestamp + "abc"), //游客标识：客户端+一串时间戳+随机字符串 例如：app2937489757987abc
        (params.scene =
          this.radarScene != ""
            ? this.radarScene + this.merchantCode
            : "APP" + this.merchantCode); //进入详情的上一页，类别+商家code，例如live202342987472599
      params.sceneDT = "0"; //进入详情的上一页，具体的id，例如名片id，动态id，商家主页的商家code，直播间的商家code
      params.progress = 100; //当前页面浏览进度，页面深度，传1，20，30，100等整数
      params.pageDescribe = "名片详情"; //页面中文描述
      params.higherLevelCode = this.userCode; //分享到IM才有
      radar.getOfCurrentRadar("clerk", params, startTimestamp);
    }
  };
  btnInvateSalesMan = () => {
    if (this.state.data && this.state.data.merchantStatus == 3) {
      if (
        this.state.data.merchantCode &&
        api.d.user.merchantCode &&
        this.state.data.merchantCode == api.d.user.merchantCode
      ) {
        DeviceEventEmitter.emit("showPastDuePay");
      } else {
        Toast.show("企业已过期，部分功能暂时无法使用！");
      }
    } else {
      const clerkStatus = util.clerkStatus(this.state.data);
      if (clerkStatus.accept) {
        this.setState({ shareInvitation: true });
      } else {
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
      }
    }
  };

  _handleAppStateChange = (nextAppState) => {
    //切换到后台暂停播放
    if (AppState.currentState == "background") {
      this._pause(false);
    } else if (AppState.currentState == "active") {
      //this._pause(true);
    }
  };

  load = () => {
    if (this.state.id) {
      this.setState({ status: "loading" });
      api.clerk_info(this.state.id, this.loadSuccess, this.loadError);
    }
  };
  //获取祝福语
  getblessing = () => {
    if (this.blessingid) {
      api.userShareGet(
        this.blessingid,
        this.getBlessingSuccess,
        this.loadBlessingError
      );
    }
  };

  loadSuccess = (status, resultCode, message, data) => {
    if (data && data != null && data != undefined && data != "-1") {
      this.setState({
        data: Object.assign({}, data, {
          isLoginUserCompany: this.state.isLoginUserCompany,
        }),
        status: "content",
      });
      this.isOneShelfStore =
        api.d.user && api.d.user.merchantCode === this.merchantCode;
      //  || (api.d.user  && api.d.user.id === data.parentUserId)

      this.isMind = data.userId === api.d.user.id;

      this.setState({
        imgUrl: data.imgUrl,
        boxUrl: data.boxUrl,
        pendantUrl: data.pendantUrl || null,
        bgskinUrl: data.bgskinUrl,
        headimg: data.headimg,
        username: data.name,
        merchantName: data.company,
        position: data.position,
        phone: data.phone,
        email: data.email,
        addr: data.addr || data.merchantAddr,
        wx: data.wx,
        signature: data.signature,
      });

      if (data.bgmUrl) {
        if (this.outLine) {
          this.playSound(data.bgmUrl);
        }
        this.setState({ bgmUrl: data.bgmUrl });
      }
    } else if (data == "-1") {
      Toast.show("该名片已删除", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
      this.exitView();
    } else {
      Toast.show("名片数据错误", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
      this.exitView();
    }
  };

  getBlessingSuccess = (status, resultCode, message, data) => {
    if (data) {
      this.setState({ datablessing: data });
    }
  };

  loadBlessingError = (status, resultCode, message, data) => {};
  getSuccess = (status, resultCode, message, data) => {
    if (data) {
      this.setState({ datablessing: data });
    }
  };

  loadError = (status, resultCode, message, data) => {
    this.setState({ status: "content" });
    this.exitView();
    Toast.show(message, {
      duration: Toast.durations.SHORT,
      position: Toast.positions.CENTER,
    });
  };

  playSound = (url) => {
    if (url) {
      this.whoosh = new Sound(url, "", (err) => {
        if (err) {
          return console.log(err);
        }
        if (this.outLine) {
          this.whoosh.play((success) => {
            if (success) {
              this.setState({ ispause: true });
            } else {
              console.log("远程文件播放失败");
            }
          });
          this.whoosh.setNumberOfLoops(-1);
        }
      });
    }
  };

  // 播放
  _play = () => {
    if (this.whoosh) {
      this.whoosh.play();
      this.time = setInterval(() => {
        this.whoosh.getCurrentTime((seconds) => {
          seconds = Math.ceil(seconds);
        });
      }, 1000);
    }
  };
  // 暂停
  _pause = (ispause) => {
    if (this.whoosh) {
      if (ispause) {
        this.whoosh.play();

        if (this.videoRef) {
          this.videoRef.play();
        }
      } else {
        this.whoosh.pause();
        if (this.videoRef) {
          this.videoRef.stop();
        }
      }
      this.setState({ ispause: ispause });
    }
  };
  // 停止
  _stop = () => {
    if (this.whoosh) {
      this.whoosh.reset();
      this.whoosh.stop();
      this.whoosh.release();

      if (this.time) {
        clearInterval(this.time);
      }
    }
  };
  shearCallBack = () => {
    // 音乐暂停
    if (this.state.ispause) {
      this._pause(false);
    } else {
      this._pause(true);
    }
  };
  //0 收藏 1 名片 2 拨打 3分享 4 购物 5 翻转 6音乐暂停
  onckshow = (num) => {
    const { isPreLook } = this.state;
    if (isPreLook) return;
    var str = "";
    if (num == 0) {
      Toast.show("不能收藏自己的名片哦", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
    } else if (num == 2) {
      if (!this.isShowWxPhoneToad()) return;
      this.setState({
        isShowLinkMan: !this.state.isShowLinkMan,
      });
    } else if (num == 3) {
      if (!this.isShowWxPhoneToad()) return;
      //分享
      this.shareClerkView();
    } else if (num == 4) {
      if (
        this.state.data &&
        this.state.data.merchantCode != "temporary" &&
        this.state.data.merchantCode != "undefined"
      ) {
        this.setState({ productisShow: true });
        this._pause(false);
      }
    } else if (num == 6) {
      // 音乐暂停
      if (this.state.ispause) {
        this._pause(false);
      } else {
        this._pause(true);
      }
    } else if (num == 7) {
      //直播跳转
      let d = this.state.data;
      if (d && d.merchantUserId && d.merchantCode) {
        util.QueryEnterpriseLiveBroadcastList(d, 1);
        this._pause(false);
      }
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
      lookEachOther: isShowWxPhone,
    });
    return isShowWxPhone;
  };

  isShowWxPhoneToad = () => {
    if (this.state.lookEachOther || this.isMind || this.isOneShelfStore) return true;
    if (this._getStatusOfIsShowWxPhone(this.state.data)) return true;

    Toast.show("该名片企业设置了不可相互查看名片", {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM,
    });
    return false;
  };

  //分享前截图作为卡片
  shareClerkView = () => {
    if (!this.state.data) {
      Toast.show("名片状态失效，暂不能分享", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
      return;
    }
    var clerkStatus = util.clerkStatus(this.state.data);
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

    var name = "";
    if (this.state.data) {
      if (
        this.state.data.merchantShortName &&
        this.state.data.merchantShortName.length > 0 &&
        this.state.data.name
      ) {
        name = this.state.data.merchantShortName + " " + this.state.data.name;
      } else if (
        this.state.data.merchantName &&
        this.state.data.merchantName.length > 0 &&
        this.state.data.name
      ) {
        name = this.state.data.merchantName + " " + this.state.data.name;
      } else if (
        this.state.data.company &&
        this.state.data.company.length > 0 &&
        this.state.data.name
      ) {
        name = this.state.data.company + " " + this.state.data.name;
      }
    }
    if (name) {
      this.clerkShareName = name + "的名片，请惠存";
    } else {
      this.clerkShareName = "这是我的名片，请惠存";
    }

    //私人定制
    if (this.state.datablessing && this.state.datablessing.content) {
      this.clerkShareName = this.state.datablessing.content;
    }

    //剪切卡片view
    if (this.clerkCardView) {
      captureRef(this.clerkCardView, {
        format: "png",
        quality: 0.8,
        result: "tmpfile",
        width: 200,
        height: 160,
        snapshotContentContainer: false,
      })
        .then((uri) => {
          if (Platform.OS === "ios") {
            this.clerkImgUrl = "file:///" + uri;
          } else {
            this.clerkImgUrl = uri;
          }
          this.setState({ shareShow: true, status: "content" });
        })
        .catch((error) => {});
    }
  };

  //退出界面
  exitView = () => {
    DeviceEventEmitter.emit("NavView", { func: "pop" });
  };
  //测量高度
  _onLayout = (e) => {
    let { x, y, width, height } = e.nativeEvent.layout;
    this.screenH = height;
  };
  //删除名片
  delSuccess = (status, resultCode, message, data) => {
    this.setState({ status: "content" });
    Toast.show("删除成功", {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM,
    });
    util.leaveGroupManager(this.groupId);
    DeviceEventEmitter.emit("MerchantClerkDel");
    this.exitView();
  };

  delError = (status, resultCode, message, data) => {
    this.setState({ status: "content" });
    console.log(data);
    console.log(message);
    console.log("删除失败的原因是什么啊");
    this.exitView();
    // Toast.show("删除失败，" + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
  };

  deleteClerk = () => {
    this.setState({ showLine: false });
    util.AlertDialog("提示", "是否要删除该名片", this.comfirmDel);
  };
  comfirmDel = () => {
    if (this.state.data) {
      this.setState({ status: "loading" });
      if (this.state.data.merchantCode === "temporary") {
        //删除临时名片
        if (api.d.user && this.state.data.userId == api.d.user.id) {
          api.clerk_temporary_delete(
            this.id,
            api.d.user.id,
            this.state.data.merchantCode,
            this.delSuccess,
            this.delError
          );
        }
      } else {
        api.clerk_apply_merchant_del(
          this.id,
          this.state.data.merchantCode,
          this.delSuccess,
          this.delError
        );
      }
    }
  };

  editClerk = () => {
    this.setState({ showLine: false });
    this.changeView("SelectCardTemplate", {
      data: this.state.data,
      sentiment: this.state.datablessing ? this.state.datablessing.content : "",
    });
    // this.changeView("MerchantClertEdit", {data: this.state.data, sentiment:this.state.datablessing ? this.state.datablessing.content : ""});
  };

  showList = () => {
    if (this.state.showLine) {
      if (this.animateView) {
        this.animateView.destory();
      }
      //this.setState({showLine:false});
    } else {
      this.setState({ showLine: true });
    }
  };
  //打开图片
  openimage = () => {
    if (this.state.headimg) {
      this.openView("MediaPageView", { list: [this.state.headimg], index: 0 });
    }
  };

  //图片翻转
  _startAnimated() {
    this.timer = setTimeout(
      () => {
        const currentView = this.state.bShowMore
          ? this._renderCardInfo()
          : this._renderCardCover();
        this.setState({
          bShowMore: !!!this.state.bShowMore,
          animatedView: currentView,
        });
      }, //延时操作
      500 //延时时间
    );
    this.state.animatedValue.setValue(0);
    this.rotateAnimated.start();
  }

  filterRenderData = (data) => {
    const { isPreLook, merchantInfo } = this.state;
    if (isPreLook) {
      this.setState({
        imgUrl: null,
      });
      this.setState({
        imgUrl: data.imgUrl,
        boxUrl: data.boxUrl,
        pendantUrl: data.pendantUrl || null,
        bgskinUrl: data.bgskinUrl,
        headimg: data.headimg,
        username: data.name,
        merchantName: data.company,
        position: data.position,
        phone: data.phone,
        email: data.email,
        addr: data.addr || merchantInfo.merchantAddr,
        wx: data.wx,
        signature: data.signature,
      });

      if (data.bgmUrl) {
        if (this.outLine) {
          this.playSound(data.bgmUrl);
        }
        this.setState({ bgmUrl: data.bgmUrl });
      }
    }
  };
  filterData = () => {
    const { data, isPreLook, merchantInfo } = this.state;
    let currentData = merchantInfo || data;
    let merchantBg = null,
      titleString = "",
      routeName = "GreetingCard",
      scenes = api.d.scenes,
      clerkValid = false,
      live = 0;
    if (currentData.merchantBgUrls && currentData.merchantBgUrls.length > 0) {
      merchantBg = util.resizeImg(
        currentData.merchantBgUrls[0],
        500,
        400,
        "fill"
      );
    }
    if (currentData.merchantName) {
      titleString = currentData.merchantName + ",诚邀您的加入！";
    }
    if (scenes && scenes.length > 0) {
      if (scenes[scenes.length - 1].route.routeName) {
        routeName = scenes[scenes.length - 1].route.routeName;
      }
    }
    let clerkStatus = util.clerkStatus(currentData);
    if (clerkStatus.accept) {
      clerkValid = true;
    }
    if (currentData.live) {
      live = currentData.live;
    }
    return {
      merchantBg: merchantBg,
      titleString: titleString,
      routeName: routeName,
      scenes: scenes,
      clerkValid: clerkValid,
      live: live,
    };
  };
  renderContentView = () => {
    const { isPreLook } = this.state;
    if (!this.state.data || this.state.data.length == 0) {
      return null;
    }
    let { merchantBg, titleString, routeName, scenes, clerkValid, live } =
      this.filterData();

    let rightView = null;
    if (
      this.state.data &&
      api.d.user &&
      this.state.data.userId == api.d.user.id
    ) {
      rightView = (
        <TouchableOpacity
          style={[
            styles.centerView,
            {
              marginLeft: Display.w1(15),
              width: Display.w1(80),
              height: Display.w1(36),
            },
          ]}
          onPress={this.showList}
        >
          <TextView style={[styles.fontWhite14]}>编辑/删除</TextView>
        </TouchableOpacity>
      );
    }
    const rotateY = this.state.animatedValue.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: ["0deg", "90deg", "0deg"],
    });

    // 分享的卡片
    var cardView = this.cardView();
    let bottomArray = ["名片商城", "微信", "朋友圈", "链接"];
    let exterArray = ["海报"];
    if (this.state.productList && this.state.productList.length > 0) {
      bottomArray = [...bottomArray, ...exterArray];
    }

    return (
      <View
        onLayout={this._onLayout}
        style={[styles.container, { backgroundColor: "transparent" }]}
      >
        <View
          style={[styles.absolute, { top: -800, backgroundColor: "#ffffff" }]}
        >
          {cardView}
        </View>
        <ImageBackground
          style={{ width: "100%", height: "100%" }}
          source={api.toSource(this.state.bgskinUrl)}
        >
          <StatusBarAndroid isWhite={true} />
          <StatusBar isWhite={true} />
          <View style={[styles.line, styles.middle, { height: 44 }]}>
            <TouchableOpacity
              style={[
                styles.absolute,
                styles.centerView,
                { padding: Display.w1(15), height: 44 },
              ]}
              onPress={press.onPress(() => {
                this.exitView();
              })}
            >
              <ArrowLeft
                width={Display.w1(10)}
                height={Display.w1(15)}
                stroke={"#ffffff"}
              />
            </TouchableOpacity>
            <View style={[styles.centerView, { flex: 1 }]}>
              <TextView
                style={{ fontSize: 18, fontWeight: "600", color: "#ffffff" }}
                ellipsizeMode={"tail"}
                numberOfLines={1}
              >
                {"智能名片"}
              </TextView>
            </View>
            <View
              style={[
                styles.absolute,
                styles.centerView,
                { height: 44, right: 0 },
              ]}
            >
              {rightView}
            </View>
          </View>
          <ScrollView
            scrollIndicatorInsets={{ right: 1 }}
            style={[{ backgroundColor: "transparent" }]}
            showsHorizontalScrollIndicator={false}
          >
            <Animated.View style={{ transform: [{ rotateY: rotateY }] }}>
              <View style={{ paddingBottom: 60 }}>
                <View
                  style={[
                    styles.top,
                    styles.center,
                    {
                      width: screenW,
                      paddingLeft: (screenW - Display.w1(326)) / 2,
                      marginTop: Display.w1(78),
                      backgroundColor: "transparent",
                    },
                  ]}
                >
                  <ImageCache
                    resizeMode={"contain"}
                    width={Display.w1(326)}
                    height={Display.w1(420)}
                    backgroundColor={"transparent"}
                    borderRadius={Display.w1(8)}
                    source={api.toSource(this.state.boxUrl)}
                  />
                  {/*未认证图标*/}
                  {this._renderNotPassIcon()}
                </View>
                <View style={styles.absolute}>
                  {/* 头像 */}
                  {this._renderHeadImg()}
                  {/* 这里是头馆 */}
                  {this._renderPendant()}
                  {/* 头部的头像信息,商家地址 */}
                  {this._renderTopInfo()}
                  {/* 主体内容 */}
                  {this.state.animatedView == null
                    ? this._renderCardCover()
                    : this.state.animatedView}
                </View>
                {this._renderStartAnimate()}
                {this._renderButtons()}
              </View>
            </Animated.View>
          </ScrollView>
          {
            // 返回编辑 - 保存
            isPreLook ? (
              <View
                style={[
                  styles.line,
                  styles.justifyAround,
                  styles.middle,
                  styles.absolute,
                  {
                    width: constants.window.width,
                    height: Display.w1(80),
                    bottom: 0,
                    left: 0,
                  },
                ]}
              >
                <ButtonSubmit
                  borderColor={global_mainColor.mainColor}
                  textColor={"#ffffff"}
                  borderWidth={1}
                  type={"small"}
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
                  backgroundColor={global_mainColor.mainColor}
                  borderRadius={22}
                  onPress={this.submit}
                  label={"保存"}
                />
              </View>
            ) : null
          }
        </ImageBackground>
        <View
          style={[
            styles.absolute,
            styles.line,
            {
              top: Platform.OS == "ios" && screenH > 800 ? 100 : 70,
              right: 20,
              width: screenW,
              height: Display.w1(41),
            },
          ]}
        >
          <View style={styles.flex} />
          <View
            style={[
              {
                width: 41,
                height: 41,
                backgroundColor: "transparent",
              },
            ]}
          >
            <MusicRotate
              ref={(ref) => {
                this.videoRef = ref;
              }}
              onPress={press.onPress(() => {
                this.onckshow(6);
              })}
              isP={this.state.ispause}
            />
          </View>
        </View>
        {this.state.showLine ? (
          <TouchableOpacity
            style={[
              styles.absolute,
              {
                height: this.screenH,
                width: constant.WINDOW.width,
                backgroundColor: "#40404070",
              },
            ]}
            activeOpacity={1}
            onPress={() => {
              if (this.animateView) {
                this.animateView.destory();
              }
            }}
          >
            <View
              style={[
                styles.absolute,
                { width: constant.WINDOW.width, bottom: Display.w1(10) },
              ]}
            >
              <AnimatedBottomView
                callback={() => {
                  this.setState({ showLine: false });
                }}
                ref={(animateView) => {
                  this.animateView = animateView;
                }}
                timeCount={400}
              >
                <View
                  style={[
                    {
                      width: constant.WINDOW.width,
                      backgroundColor: "#ffffff",
                      borderRadius: Display.w1(12),
                    },
                  ]}
                >
                  {clerkValid ? (
                    <TouchableOpacity
                      onPress={this.editClerk}
                      style={[styles.centerView, { height: Display.w1(50) }]}
                    >
                      <TextView
                        style={[
                          styles.fontBlue16,
                          {
                            paddingRight: 4,
                            paddingLeft: 4,
                          },
                        ]}
                      >
                        编辑名片
                      </TextView>
                    </TouchableOpacity>
                  ) : null}

                  <View style={{ backgroundColor: "#eeeeee", height: 0.5 }} />
                  <TouchableOpacity
                    onPress={this.deleteClerk}
                    style={[styles.centerView, { height: Display.w1(50) }]}
                  >
                    <TextView
                      style={[
                        styles.fontRed16,
                        {
                          paddingRight: 4,
                          paddingLeft: 4,
                        },
                      ]}
                    >
                      删除名片
                    </TextView>
                  </TouchableOpacity>
                  <View
                    style={{
                      backgroundColor: "#eeeeee",
                      height: Display.w1(10),
                    }}
                  />
                  <TouchableOpacity
                    onPress={this.showList}
                    style={[styles.centerView, { height: Display.w1(50) }]}
                  >
                    <TextView
                      style={[
                        styles.fontNomal16,
                        {
                          paddingRight: 4,
                          paddingLeft: 4,
                        },
                      ]}
                    >
                      取消
                    </TextView>
                  </TouchableOpacity>
                </View>
              </AnimatedBottomView>
            </View>
          </TouchableOpacity>
        ) : null}
        {this.state.productisShow ? (
          <TouchableOpacity
            style={[
              styles.absolute,
              {
                height: this.screenH,
                width: constant.WINDOW.width,
                backgroundColor: "#40404070",
              },
            ]}
            activeOpacity={1}
            onPress={() => {
              if (this.animateView) {
                this.animateView.destory();
              }
            }}
          >
            <View
              style={[
                styles.absolute,
                { width: constant.WINDOW.width, bottom: 0 },
              ]}
            >
              <AnimatedBottomView
                callback={() => {
                  this.setState({ productisShow: false });
                }}
                ref={(animateView) => {
                  this.animateView = animateView;
                }}
                timeCount={400}
              >
                <ClerkProductListPop
                  callback={() => {
                    if (this.animateView) {
                      this.animateView.destory();
                    }
                  }}
                  clerkData={this.state.data}
                  sceneRouteName={routeName}
                ></ClerkProductListPop>
              </AnimatedBottomView>
            </View>
          </TouchableOpacity>
        ) : null}
        {this.state.shareShow && this.state.data ? (
          <ShareModule
            titleString={this.clerkShareName}
            imgUrl={this.clerkImgUrl}
            headImg={
              this.state.data && this.state.data.headimg
                ? this.state.data.headimg
                : this.clerkImgUrl
            }
            isShow={this.state.shareShow}
            userId={this.state.data.userId}
            height={this.screenH}
            type={"clerk"}
            data={this.state.data}
            extraData={{
              id: this.state.data.id,
              extendId: this.blessingid,
              userCode: this.state.data.userCode,
              codeString: this.state.data.merchantCode
                ? this.state.data.merchantCode
                : null,
            }}
            merchantCode={this.state.data.merchantCode}
            callBack={() => this.shearCallBack()}
            bottomArray={bottomArray}
            cancle={() => this.setState({ shareShow: false })}
          />
        ) : null}
        {this.state.data &&
        api.d.wechatRouteStorage &&
        this.state.data.merchantCode &&
        api.d.wechatRouteStorage[
          this.state.data.merchantCode + "businessCardDetail"
        ] &&
        api.d.wechatRouteStorage[
          this.state.data.merchantCode + "businessCardDetail"
        ].userName ? (
          <PanResponderButton
            styles={{ bottom: 220 }}
            onPress={() => {
              let data = this.state.data;
              if (
                api.d.wechatRouteStorage &&
                data &&
                data.merchantCode &&
                api.d.wechatRouteStorage[
                  data.merchantCode + "businessCardDetail"
                ] &&
                api.d.wechatRouteStorage[
                  data.merchantCode + "businessCardDetail"
                ].userName
              ) {
                util.jumpWechatIndicate(
                  api.d.wechatRouteStorage[
                    data.merchantCode + "businessCardDetail"
                  ]
                );
              }
            }}
          >
            <JumpWechat data={this.state.data} />
          </PanResponderButton>
        ) : null}
        {this.state.shareInvitation &&
        this.state.data &&
        this.state.data.merchantCode &&
        merchantBg &&
        this.state.data.role ? (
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
                codeString={this.state.data.merchantCode}
                titleString={titleString}
                onPress={() => {
                  this.setState({ shareInvitation: false });
                }}
                imgUrl={merchantBg}
                role={this.state.data.role}
                type="merchant_clerk"
                id={this.state.data.merchantCode}
                userId={api.d.user.id}
              />
            </View>
          </TouchableOpacity>
        ) : null}
        {this.bottomPopView()}
      </View>
    );
  };

  _renderNotPassIcon() {
    if (!this.state.data || this.state.data.merchantCertified != 0) return null;
    return (
      <View
        style={[
          styles.absolute,
          { right: Display.w1(55), top: Display.w1(32) },
        ]}
      >
        <Image
          style={{
            width: Display.w1(56),
            height: Display.w1(56),
          }}
          source={require("../img/merchant/merchantNotPass.png")}
        />
      </View>
    );
  }
  _renderHeadImg() {
    return (
      <View
        style={[
          styles.middle,
          {
            width: screenW,
            height: Display.w1(86),
            // marginTop: Display.w1(41),
            marginTop: Display.w1(32),
          },
        ]}
      >
        <TouchableOpacity onPress={this.openimage}>
          <ImageCache
            width={Display.w1(86)}
            height={Display.w1(86)}
            borderRadius={Display.w1(43)}
            source={api.toSource(this.state.headimg)}
          />
        </TouchableOpacity>
      </View>
    );
  }
  _renderPendant() {
    if (!this.state.pendantUrl) return null;
    return (
      <View
        style={[
          styles.line,
          styles.top,
          styles.center,
          {
            width: screenW,
            height: Display.w1(90),
            marginTop: Display.w1(-100),
            marginLeft: 5,
            backgroundColor: "transparent",
          },
        ]}
      >
        <TouchableOpacity onPress={this.openimage}>
          <Image
            style={{
              width: Display.w1(85),
              height: Display.w1(63),
            }}
            source={api.toSource(this.state.pendantUrl)}
          />
        </TouchableOpacity>
      </View>
    );
  }
  _renderTopInfo() {
    return (
      <View
        style={[
          styles.middle,
          styles.container,
          {
            width: screenW,
            marginTop: Display.w1(20),
            backgroundColor: "transparent",
          },
        ]}
      >
        <View style={[styles.line, styles.bottom]}>
          <TextView
            style={{
              maxWidth: Display.w1(200),
              fontSize: 14,
              color: "#fff",
            }}
          >
            {this.state.username}
          </TextView>
          <TextView
            numberOfLines={1}
            style={[
              {
                maxWidth: Display.w1(160),
                fontSize: 14,
                color: "#fff",
                marginLeft: Display.w1(6),
              },
            ]}
          >
            {this.state.position}
          </TextView>
        </View>
        <TextView
          style={[
            {
              fontSize: 14,
              color: "#fff",
              marginTop: Display.w1(8),
            },
          ]}
        >
          {this.state.merchantName}
        </TextView>
      </View>
    );
  }
  _renderCardCover() {
    return (
      <React.Fragment>
        <View style={{ height: Display.w1(12) }} />
        <View
          style={[
            styles.centerView,
            {
              width: screenW,
              marginTop: Display.w1(12),
            },
          ]}
        >
          <Image
            style={{
              width: Display.w1(142),
              height: Display.w1(142),
            }}
            source={api.toSource(this.state.imgUrl)}
          />
          <View
            style={[
              styles.middle,
              styles.container,
              styles.centerView,
              {
                width: Display.w1(210),
                height: Display.w1(80),
                marginTop: Display.w1(12),
                backgroundColor: "transparent",
              },
            ]}
          >
            <TextView
              numberOfLines={2}
              style={[
                styles.center,
                {
                  width: Display.w1(210),
                  textAlign: "center",
                  height: Display.w1(80),
                  fontSize: 14,
                  color: "#fff",
                  lineHeight: Display.w1(22),
                },
              ]}
            >
              {this.state.datablessing ? this.state.datablessing.content : ""}
            </TextView>
          </View>
        </View>
      </React.Fragment>
    );
  }
  _renderCardInfo() {
    return (
      <View
        style={[
          styles.centerView,
          {
            width: screenW,
          },
        ]}
      >
        <View style={{ width: Display.w1(230), height: Display.w1(220) }}>
          <View style={{ height: Display.w1(16) }} />
          {this.state.lookEachOther || this.isMind || this.isOneShelfStore
            ? this._renderCell("电话", this.state.phone)
            : null}

          {this.state.lookEachOther || this.isMind || this.isOneShelfStore
            ? this._renderCell("微信", this.state.wx || "暂无")
            : null}

          {this._renderCell("地址", this.state.addr)}
          {this._renderCell("签名", this.state.signature)}
        </View>
      </View>
    );
  }
  _renderCell(name, value) {
    return (
      <React.Fragment>
        <View style={[styles.line, styles.flex]}>
          <TextView style={{ fontSize: 13, color: "#ffffff" }}>{name}</TextView>
          <TextView
            selectable={true}
            style={[
              {
                fontSize: 13,
                color: "#ffffff",
                width: Display.w1(200),
                marginLeft: 8,
                paddingRight: 12,
              },
            ]}
          >
            {value}
          </TextView>
        </View>
      </React.Fragment>
    );
  }
  _renderStartAnimate() {
    return (
      <View
        style={[
          styles.centerView,
          {
            width: screenW,
            bottom: Display.w1(45),
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.centerView,
            {
              borderRadius: Display.w1(13),
              backgroundColor: "rgba(255, 255, 255, 0.2)",
              paddingHorizontal: Display.w1(16),
              paddingVertical: Display.w1(5.3),
            },
          ]}
          onPress={press.onPress(() => {
            this._startAnimated();
          })}
        >
          <Image
            style={{
              width: Display.w1(16),
              height: Display.w1(15),
              tintColor: "#fff",
            }}
            source={require("./detail/images/qiehuan.png")}
          />
        </TouchableOpacity>
      </View>
    );
  }
  _renderButtons() {
    const { live } = this.filterData();
    return (
      <View
        style={[
          styles.line,
          styles.centerView,
          {
            width: screenW,
            marginTop: Display.w1(10),
            marginBottom: Display.w1(20),
            paddingLeft: Display.w1(20),
            paddingRight: Display.w1(20),
            backgroundColor: "transparent",
          },
        ]}
      >
        <View style={[styles.line]}>
          {this.state.id == api.d.user.id ? (
            <TouchableOpacity
              onPress={press.onPress(() => {
                this.onckshow(0);
              })}
            >
              <Image
                style={{
                  width: Display.w1(20),
                  height: Display.w1(20),
                }}
                source={
                  this.state.cancel
                    ? require("../img/card/collection_not.png")
                    : require("../img/card/collection_yes.png")
                }
              ></Image>
            </TouchableOpacity>
          ) : null}
          <View style={{ width: 20 }} />
          <TouchableOpacity
            onPress={press.onPress(() => {
              this._startAnimated();
            })}
          >
            <Image
              style={{
                width: Display.w1(20),
                height: Display.w1(20),
              }}
              source={
                this.state.bShowMore
                  ? require("../img/card/workcard.png")
                  : require("../img/card/workcardpressed.png")
              }
            ></Image>
          </TouchableOpacity>
          <View style={{ width: 20 }} />
          <TouchableOpacity
            onPress={press.onPress(() => {
              this.onckshow(2);
            })}
          >
            <Image
              style={{
                width: Display.w1(20),
                height: Display.w1(20),
              }}
              source={require("../img/card/tel.png")}
            ></Image>
          </TouchableOpacity>
          <View style={{ width: 20 }}></View>
          <TouchableOpacity
            onPress={press.onPress(() => {
              this.onckshow(3);
            })}
          >
            <Image
              style={{
                width: Display.w1(20),
                height: Display.w1(20),
              }}
              source={require("../img/card/sharem.png")}
            ></Image>
          </TouchableOpacity>
          <View style={{ width: 20 }}></View>
          <TouchableOpacity
            onPress={press.onPress(() => {
              this.onckshow(4);
            })}
          >
            <Image
              style={{
                width: Display.w1(20),
                height: Display.w1(20),
              }}
              source={require("../img/card/shopping.png")}
            ></Image>
          </TouchableOpacity>
          {/*直播按钮*/}
          {live == 1 ? (
            <TouchableOpacity
              onPress={press.onLogin(() => {
                this.onckshow(7);
              })}
              style={[
                styles.line,
                styles.middle,
                { marginLeft: Display.w1(20) },
              ]}
            >
              <View>
                <Image
                  style={{
                    width: Display.w1(20),
                    height: Display.w1(20),
                  }}
                  source={require("../img/huanxinIM/icon_live_24px.png")}
                ></Image>
              </View>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    );
  }
  renderView = () => {
    return (
      <MultiView
        status={this.state.status}
        renderContentView={this.renderContentView}
      />
    );
  };

  // 拨打电话 - 保存通讯录
  bottomPopView = () => {
    return (
      <PopOfLinkMan data={this.state.data} isShow={this.state.isShowLinkMan} />
    );
  };

  render() {
    return <UserView view={this.renderView} />;
  }

  // 判断是否应该出现海报的选择
  getStormProduct = () => {
    let params = {
      storeCode: this.state.merchantCode,
      pageIndex: 1,
      pageLimit: 1,
    };
    api.internalRewardEventPage(params, (status, resultCode, message, data) => {
      if (data) {
        this.setState({
          productList: data.list,
        });
      }
    });
  };
  // 分享卡片view
  cardView = () => {
    let data = this.state.data;
    if (!data) {
      return null;
    }
    let bg = this.state.data.bgskinUrl
      ? api.toSource(this.state.data.bgskinUrl)
      : "";
    let imgUrl = this.state.data.imgUrl
      ? api.toSource(this.state.data.imgUrl)
      : "";
    let img = this.state.data.headimg
      ? api.toSource(this.state.data.headimg)
      : "";
    let mName = this.state.data.name ? this.state.data.name : "";
    let role = this.state.data.position ? this.state.data.position : "";
    let phone = this.state.data.phone ? this.state.data.phone : "";
    let company = this.state.data.merchantName
      ? this.state.data.merchantName
      : "";
    return (
      <View
        ref={(ref) => {
          this.clerkCardView = ref;
        }}
        style={[
          styles.centerView,
          {
            backgroundColor: "#ffffff",
            width: Display.w1(345),
            height: Display.w1(276),
          },
        ]}
      >
        <Image
          source={bg}
          style={[
            styles.absolute,
            { width: Display.w1(345), height: Display.w1(276) },
          ]}
        ></Image>
        <View
          style={[
            styles.centerView,
            {
              width: Display.w1(283),
              height: Display.w1(196),
              borderRadius: 8,
              backgroundColor: "#ffd45a",
            },
          ]}
        >
          <View
            style={[
              styles.centerView,
              {
                borderRadius: 8,
                width: Display.w1(278),
                height: Display.w1(191),
                backgroundColor: "#ffffff",
              },
            ]}
          >
            <Image
              style={[
                {
                  resizeMode: "contain",
                  width: Display.w1(150),
                  height: Display.w1(110),
                },
              ]}
              source={imgUrl}
            />
            <View
              style={[
                styles.line,
                styles.middle,
                { marginTop: Display.w1(18) },
              ]}
            >
              {img ? (
                <Image
                  style={{
                    borderRadius: 4,
                    width: Display.w1(43),
                    height: Display.w1(43),
                  }}
                  source={img}
                />
              ) : null}
              <View
                style={{ marginLeft: Display.w1(10), width: Display.w1(140) }}
              >
                <View style={[styles.line, styles.bottom]}>
                  <TextView
                    ellipsizeMode={"tail"}
                    numberOfLines={1}
                    style={[styles.fontDeep16, { width: Display.w1(50) }]}
                  >
                    {mName}
                  </TextView>
                  <TextView
                    ellipsizeMode={"tail"}
                    numberOfLines={1}
                    style={[
                      styles.fontDeep10,
                      {
                        marginBottom: 2,
                        marginLeft: Display.w1(12),
                        width: Display.w1(80),
                      },
                    ]}
                  >
                    {role}
                  </TextView>
                </View>
                <TextView
                  ellipsizeMode={"tail"}
                  numberOfLines={2}
                  style={[
                    styles.fontDeep10,
                    {
                      marginTop: Display.w1(10),
                      width: Display.w1(140),
                    },
                  ]}
                >
                  {company}
                </TextView>
              </View>
              <View
                style={{
                  width: 1,
                  height: Display.w1(30),
                  backgroundColor: "#eee",
                }}
              />
              <View style={{ marginLeft: Display.w1(20) }}>
                <Image
                  source={require("../img/clerk/phone.png")}
                  style={{ width: Display.w1(18), height: Display.w1(18) }}
                ></Image>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };
  // 预览提交保存
  submit = () => {
    api.clerk_mine_info(this.state.data, this.submitSuccess, () => {
      this.setState({ status: "content" });
      this.exitView();
      DeviceEventEmitter.emit("MerchantClerkEdit", null);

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
    this.changeView("GreetingCard", {
      id: this.state.merchantInfo.id,
      blessingid: this.state.blessingid,
      merchantCode: this.state.merchantInfo.merchantCode,
    });
    DeviceEventEmitter.emit("MerchantClerkEdit", null);
  };
}

export default GreetingCard;
