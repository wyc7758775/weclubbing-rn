"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from "react";
import {
  DeviceEventEmitter,
  View,
  Platform,
  AlertIOS,
  Alert,
} from "react-native";

import Toast from "react-native-root-toast";
import Orientation from "react-native-orientation";

import api from "./core/api";
import styles from "./core/styles";
import NavView from "./core/NavView";
import MainHome from "./MainHome/index";
import MainMine from "./pages/mainMine/MainMine";
import MainLoad from "./MainLoad";
////import AnalyticsUtil from "./AnalyticsUtil";
import MainProduct from "./MainProduct";
import MerchantTypePermission from "./core/util/MerchantTypePermission";
import ActivityProductAgentChangeList from "./group/ActivityProductAgentChangeList";
import RelateEnterpriseList from "./group/SelfClientsManage/RelateEnterpriseList";
import PopupTips from "./component/PopupTips";
import ModelAlert from "./component/ModelAlert";
import liveUtil from "./liveplay/liveUtil";
import MerchantTypeConstant from "./core/util/MerchantTypeConstant";
import SwitchTab from "./switch/SwitchTab";
import { NavigationActions, StackActions } from "react-navigation";
import SwitchButtom from "./switch/SwitchButtom";
import constant from "./core/constant";
import checkinApi from "./merchantCheckin/services/checkinApi";
import { switchModeAction } from "./login/redux/action/UserInfoAction";

class Main extends NavView {
  constructor(props) {
    super(props);
    this.tabName = "MainHome";
    if (
      this.props.navigation.state.params &&
      this.props.navigation.state.params.tabName
    ) {
      let tab = this.props.navigation.state.params.tabName;
      if (
        tab == "MainProduct" ||
        tab == "MyBusinessCardList" ||
        tab == "RelateEnterpriseList" ||
        tab == "MainMine" ||
        tab == "MyBussinessMessage"
      ) {
        this.tabName = tab;
      }
    }
  }

  httpEvent = (e) => {
    try {
      var msg = JSON.parse(e);
      if (
        msg.status == 401 ||
        msg.status == 402 ||
        msg.status == 403 ||
        msg.resultCode == "shiro.digest.error" ||
        msg.resultCode == "auth.login.required" ||
        msg.resultCode == "shiro.principal.unknown.error" ||
        msg.resultCode == "shiro.token.invalid.error"
      ) {
        //不管弹不弹登录页面，就先清除再说
        api.logout((err) => {
          //切换tab监听
          DeviceEventEmitter.emit("Logout", null);
          let showLogin = api.d.showLogin;
          if (!showLogin) {
            api.d.showLogin = true;
            this.openViewAuto("Login");
          }
        });
      } else if (msg.resultCode == "auth.required.phone") {
        this.openViewAuto("MineAuthcPhone");
        Toast.show(msg.message, {
          duration: Toast.durations.SHORT,
          position: Toast.positions.BOTTOM,
        });
      } else if (msg.resultCode == "no_certified_error") {
      } else if (msg.resultCode == "core.input.restrict") {
        Toast.show(msg.message, {
          duration: Toast.durations.SHORT,
          position: Toast.positions.BOTTOM,
        });
      } else if (msg.resultCode == "repeated_error") {
        Toast.show("请不要重复提交！", {
          duration: Toast.durations.SHORT,
          position: Toast.positions.BOTTOM,
        });
      }
    } catch (e) {}
  };

  navViewEvent = (e) => {
    try {
      if (e.func == "navigate") {
        //防止重复调起登录页面
        if (e.name && e.name == "Login") {
          var scenes = api.d.scenes;
          if (scenes && scenes.length > 0) {
            var name = scenes[scenes.length - 1].route.routeName;
            if (name && name == "Login") {
              return;
            }
          }
        }

        if (this.navigateChange) {
          this.navigateChange = false;
          if (Platform.OS === "ios") {
            this.props.navigation.push(e.name, e.options);
          } else {
            this.props.navigation.navigate(e.name, e.options);
          }
          ////AnalyticsUtil.onPageStart(e.name);
        }
      } else if (e.func == "replace") {
        if (this.navigateChange) {
          this.navigateChange = false;
          this.nextName = e.name;
          this.nextOptions = e.options;
          this.props.navigation.pop();
          ////AnalyticsUtil.onPageEnd(e.name);
        }
      } else if (e.func == "pop") {
        if (api.d.scenes && api.d.scenes.length > 1) {
          this.props.navigation.pop();
          ////AnalyticsUtil.onPageEnd(e.name);
        } else {
          if (api.d.showLoginOther) {
            this.loginOtherShow();
          }
        }
      } else if (e.func == "next") {
        this.navigateChange = true;
        if (this.nextName) {
          var name = this.nextName;
          var options = this.nextOptions;
          this.nextName = null;
          this.nextOptions = null;

          if (Platform.OS === "ios") {
            this.props.navigation.push(name, options);
          } else {
            this.props.navigation.navigate(name, options);
          }
          ////AnalyticsUtil.onPageStart(e.name);
        }
        if (api.d.showLoginOther) {
          if (api.d.scenes && api.d.scenes.length > 1) {
            DeviceEventEmitter.emit("NavView", { func: "pop" });
          } else {
            this.loginOtherShow();
          }
        }
      } else if (e.func == "replaceAuto") {
        this.nextName = e.name;
        this.nextOptions = e.options;
        if (api.d.scenes && api.d.scenes.length > 1) {
          this.props.navigation.pop();
          ////AnalyticsUtil.onPageEnd(e.name);
        }
      } else if (e.func == "navigateAuto") {
        if (Platform.OS === "ios") {
          this.props.navigation.push(e.name, e.options);
        } else {
          this.props.navigation.navigate(e.name, e.options);
        }
        ////AnalyticsUtil.onPageStart(e.name);
      } else if (e.func == "popToTop") {
        if (Platform.OS == "android" && NavigationActions) {
          this.props.navigation.dispatch(NavigationActions.popToTop());
        } else {
          if (StackActions) {
            this.props.navigation.dispatch(StackActions.popToTop());
          }
        }
      }
    } catch (e) {}
  };

  pageJumpEvent = (e) => {
    try {
      if (
        e.userId !== null &&
        e.userId !== undefined &&
        e.code !== undefined &&
        e.code !== null
      ) {
        var info = {};
        info.mineId = null;
        info.code = e.code;
        if (api.d.user && api.d.user.id) {
          info.mineId = api.d.user.id;
        }
        api.d.shareUserCode[e.userId] = info;
      }
    } catch (e) {}
  };

  componentDidMount() {
    Orientation.lockToPortrait();
    //AnalyticsUtil.onEvent('homestart');
    this.navigateChange = true;
    this.userl = DeviceEventEmitter.addListener("user", this.userEvent);
    this.httpl = DeviceEventEmitter.addListener("http", this.httpEvent);
    this.NavViewl = DeviceEventEmitter.addListener(
      "NavView",
      this.navViewEvent
    );
    this.SharePageJump = DeviceEventEmitter.addListener(
      "SharePageJump",
      this.pageJumpEvent
    );
    // this.loginOtherl = DeviceEventEmitter.addListener('loginOther', this.loginOtherEvent);
    this.updateProductPrice = DeviceEventEmitter.addListener(
      "updateProductPrice",
      this.updateProductPriceEvent
    );
    this.updateProductPriceOpen = DeviceEventEmitter.addListener(
      "updateProductPriceOpen",
      this.updateProductPriceOpenEvent
    );
    this.merchantStoreEnter = DeviceEventEmitter.addListener(
      "365StoreEnter",
      this.merchantStoreEnterEvent
    );
    this.clerkTabJump = DeviceEventEmitter.addListener(
      "mainTabJumpTo",
      this.jumpBusinessCardPage
    );
    this.switchModeComplete = DeviceEventEmitter.addListener(
      "loginChooseClientCompleteEvent",
      this.getStoreSignProtocol
    );
  }

  componentWillUnmount() {
    this.userl && this.userl.remove();
    this.httpl && this.httpl.remove();
    this.NavViewl && this.NavViewl.remove();
    this.SharePageJump && this.SharePageJump.remove();
    this.loginOtherl && this.loginOtherl.remove();
    this.updateProductPrice && this.updateProductPrice.remove();
    this.updateProductPriceOpen && this.updateProductPriceOpen.remove();
    this.merchantStoreEnter && this.merchantStoreEnter.remove();
    this.clerkTabJump && this.clerkTabJump.remove();
    this.switchModeComplete && this.switchModeComplete.remove();

    this.timer && clearTimeout(this.timer);
  }

  componentDidUpdate(prevProps, prevState, snapshot): void {}

  loginOtherEvent = (data) => {
    try {
      if (data) {
        if (data && data.ssdid) {
          let user = api.d.user;
          let ssdid = api.d.ssdid;
          let loginTime = api.d.loginTime;
          let dataTime = data.time.time;
          if (
            !api.d.showLoginOther &&
            user &&
            ssdid != data.ssdid &&
            (!loginTime || dataTime > loginTime)
          ) {
            if (
              (api.d.user &&
                api.d.user.merchantType &&
                MerchantTypePermission.hasLivePermission(
                  api.d.user.merchantType
                ) &&
                api.d.user.merchantCode &&
                api.d.user.merchantTypeStatus ==
                  MerchantTypeConstant.MERCHANT_STATUS_AUDIT) ||
              api.d.user.merchantTypeStatus ==
                MerchantTypeConstant.MERCHANT_STATUS_PASTDUE ||
              api.d.user.merchantTypeStatus ==
                MerchantTypeConstant.MERCHANT_STATUS_PSAA
            ) {
              // 检测是否在直播
              liveUtil.liveToStop(api.d.user.merchantCode);
            }
            api.d.showLoginOther = true;
            api.logout(this.loginOther);
          }
        }
      }
    } catch (err) {}
  };

  loginOther = () => {
    //提示logout
    DeviceEventEmitter.emit("Logout", null);

    DeviceEventEmitter.emit("NavView", { func: "pop" });
  };

  loginOtherShow = () => {
    var title = "提示";
    var content = "您的账户已在其它设备登录\n您被迫下线!";
    api.d.showLoginOther = false;
    if (Platform.OS === "ios") {
      AlertIOS.alert(title, content, [
        {
          text: "重新登录",
          onPress: this.loginAgain,
        },
        {
          text: "确认",
          onPress: this.loginOtherConfirm,
        },
      ]);
    } else {
      Alert.alert(title, content, [
        {
          text: "重新登录",
          onPress: this.loginAgain,
        },
        {
          text: "确认",
          onPress: this.loginOtherConfirm,
        },
      ]);
    }
  };

  loginAgain = () => {
    api.d.showLoginOther = false;
    api.d.showLogin = true;
    this.openView("Login");
  };

  loginOtherConfirm = () => {
    api.d.showLoginOther = false;
    api.d.showLogin = true;
  };

  //请求企业是否签署协议（e签宝），是否需要弹窗提示签署
  getStoreSignProtocol = () => {
    this.timer && clearTimeout(this.timer);
    if (api.d.user) {
      let params = {
        merchantCode: api.d.user.merchantCode,
        userId: api.d.user.id,
      };
      api.load("esignTimesTipPopList", (error, listData) => {
        let bIsTipsTime = false;
        let esignTimesList = [];
        let times = null;
        if (listData != null) {
          esignTimesList = listData;
          for (let i = 0; i < esignTimesList.length; i++) {
            if (
              esignTimesList[i] &&
              esignTimesList[i]["userId"] == api.d.user.id &&
              esignTimesList[i]["times"]
            ) {
              times = esignTimesList[i]["times"];
              break;
            }
          }
          if (times == null) {
            bIsTipsTime = true;
          }
        } else {
          bIsTipsTime = true;
        }
        checkinApi.getJudgeUserSign(
          params,
          (status, resultCode, message, data) => {
            if (data) {
              let nowTime = new Date().getTime();
              // console.warn("上次提示已过分钟:"+((nowTime - times) / 1000 / 60));
              let strTips = data.tipText ? data.tipText : "";
              let tipTime = data.tipTime ? data.tipTime : 1;
              if (times + tipTime * 60 * 1000 < nowTime) {
                bIsTipsTime = true;
              }
              if (data.toBeContinue == 1) {
                //需要继续提示
                this.timer = setTimeout(
                  this.getStoreSignProtocol,
                  tipTime * 60 * 1000
                );
              }
              if (this.alertRef && data.signMust == 1 && bIsTipsTime) {
                esignTimesList.length >= 2 && esignTimesList.splice(0, 1);
                esignTimesList.push({
                  userId: api.d.user.id,
                  times: new Date().getTime(),
                });
                api.save("esignTimesTipPopList", esignTimesList);
                this.alertRef.show({
                  description: strTips,
                  sureText: "签署",
                  bShowCancel: true,
                  blankSpaceCanClose: false,
                  onPressSure: () => {
                    this.openView("ProtocolSign", { showTitleBar: true });
                  },
                });
              }
            }
          },
          (status, resultCode, message, data) => {}
        );
      });
    } else {
      this.timer && clearTimeout(this.timer);
    }
  };

  userEvent = (e) => {
    let user = api.d.user;
    if (!user) {
      if (this.tabProps) {
        if (Platform.OS === "ios") {
          this.tabProps.navigate("MainHome");
          this.showTechGuide();
        } else if (Platform.OS === "android") {
          this.tabProps.jumpToIndex(0);
          this.showTechGuide();
        }
      }
    } else {
      if (this.tabProps) {
        if (Platform.OS === "ios") {
          this.tabProps.navigate(this.tabProps.state.routeName);
          if (this.tabProps.state.routeName == "MainHome") {
            this.showTechGuide();
          }
          if (this.tabProps.state.routeName == "MainMine") {
            this.showMineGuide();
          }
        } else if (Platform.OS === "android") {
          this.tabProps.jumpToIndex(this.tabProps.scene.index);
          if (this.tabProps.scene.index == 0) {
            this.showTechGuide();
          }
          if (this.tabProps.scene.index == 4) {
            this.showMineGuide();
          }
        }
      }
    }
    api.messageCheck();
    api.certCheck();
  };

  showTechGuide = () => {};

  showMineGuide = () => {
    if (api.d.guideMineShow == null || api.d.guideMineShow == undefined) {
      DeviceEventEmitter.emit("mineGuide", null);
    } else if (api.d.guideMineShow) {
      DeviceEventEmitter.emit("mineGuide", null);
    }
  };

  jumpBusinessCardPage = () => {
    if (!api.d.user) {
      this.openView("Login");
      return;
    }
    DeviceEventEmitter.emit("MainCardRefresh", null);
    if (this.tabProps) {
      if (Platform.OS === "ios") {
        this.tabProps.navigate("MyBusinessCardList");
      } else if (Platform.OS === "android") {
        this.tabProps.jumpToIndex(2);
      }
    } else if (
      api.d.MainHomeTabProps &&
      api.d.MainHomeTabProps.navigation &&
      api.d.MainHomeTabProps.navigation.navigate
    ) {
      api.d.MainHomeTabProps.navigation.navigate("MyBusinessCardList");
    }
  };

  openProductChangeDetail = () => {
    this.openView("ActivityProductAgentChangeList");
  };

  updateProductPriceOpenEvent = (e) => {
    this.openUpdateProductPriceTips();
  };

  updateProductPriceEvent = (e) => {
    this.openUpdateProductPriceTips();
    api.save("updateProductPriceNotRead", true);
  };

  openUpdateProductPriceTips = () => {
    if (this.tip) {
      this.tip.show(
        "商品货源变化",
        "因为商品货源被修改，货源对应的商品的价格或库存受到影响",
        "忽略",
        "查看详情",
        this.openProductChangeDetail,
        () => {
          this.tip.close();
        }
      );
    }
  };

  merchantStoreEnterEvent = () => {
    if (this.alertRef) {
      this.alertRef.show({
        description:
          "开通" +
          MerchantTypePermission.getMerchantTypeName("365store") +
          "成功，平台工作人员将会在1个工作日内联系您，请耐心等待或联系平台客服400-003-2229",
        bShowCancel: false,
      });
    }
  };

  _onLayout = (e) => {
    let { x, y, width, height } = e.nativeEvent.layout;
    api.d.WHEIGHT = height;
  };
  loadFinish = () => {
    if (this.tabRef) {
      this.tabRef.defaultMode();
    }

    this.getStoreSignProtocol();
  };

  renderContentView = () => {
    return (
      <View
        onLayout={this._onLayout}
        style={[
          styles.container,
          styles.line,
          styles.center,
          styles.middle,
          { flex: 1 },
        ]}
      >
        <SwitchTab
          onRef={(ref) => {
            this.tabRef = ref;
          }}
        />
        <SwitchButtom callBack={this.switchCallback} />
        <PopupTips
          ref={(ref) => {
            this.tip = ref;
          }}
        />
        <ModelAlert
          ref={(ref) => {
            this.alertRef = ref;
          }}
          title={"提示"}
        />
      </View>
    );
  };

  render() {
    return (
      <MainLoad
        finish={this.loadFinish}
        renderContentView={this.renderContentView}
      />
    );
  }
}

export default Main;
