import React from "react";
import { View } from "react-native";

import ScrollableTabView from "react-native-scrollable-tab-view";
import Toast from "react-native-root-toast";

import styles from "../../core/styles";
import util from "../../core/util";
import api from "../../core/api";
import MerchantTypePermission from "../../core/util/MerchantTypePermission";

import MineClerk from "./MainClerk";
import MerchantClerkFavoriteCompany from "./pages/addressList/MerchantClerkFavoriteCompany";
import NavView from "../../core/NavView";
import HomeBarComponent from "./renders/HomeBarComponent";

import StatusBarAndroid from "../../component/StatusBarAndroid";
import StatusBarIOS from "../../component/StatusBar";
import SwitchNavigate from "../../switch/SwitchNavigate";
import AddMenus from "./AddMenus";

export default class MainClerk extends NavView {
  constructor(props) {
    super(props);
    this.state = {
      isShow: false,
    };
  }

  navRouter = (key) => {
    let routeKey = null,
      analyKey = null;

    switch (key) {
      case "浏览记录":
        routeKey = "BrewHository";
        analyKey = "card_history";
        break;
      case "成为合伙人":
        routeKey = "MerchantClerkSearch";
        analyKey = "card_apply";
        break;
      case "搜索":
        // routeKey = 'DailyPosterList'
        routeKey = globol_currentPageInClerk
          ? "SearchBusinessCard"
          : "SearchListInClerk";
        break;
      case "展开更多":
        this.setState({
          isShow: !this.state.isShow,
        });
        break;
      case "扫一扫":
        this.openView("Scan", { inputType: 1 });
        break;
      case "购买智能名片":
        let user = api.d.user;
        if (user) {
          if (MerchantTypePermission.isMerchantCheckIn()) {
            if (user.myBuy365) {
              this.openView("MerchantTypeBuyIntro");
            } else {
              Toast.show("当前无法购买智能名片", {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM,
              });
            }
          } else {
            util.merchantCheckInPage();
          }
        }
        break;
      case "关联企业":
        this.openView("RelateMerchantList");
        break;
      default:
        break;
    }

    // analyKey && AnalyticsUtil.eventCount(analyKey)
    routeKey && this.openView(routeKey);
  };

  ContentView = () => {
    return (
      <ScrollableTabView
        renderTabBar={() => <HomeBarComponent handle={this.navRouter} />}
        locked={false}
        initialPage={0}
        tabBarPosition={"top"}
      >
        <View tabLabel={"我的名片"} style={[styles.container]}>
          <MineClerk />
        </View>
        <View tabLabel={"通讯录"} style={[styles.container]}>
          <MerchantClerkFavoriteCompany />
        </View>
      </ScrollableTabView>
    );
  };

  render() {
    return (
      <React.Fragment>
        <StatusBarAndroid />
        <StatusBarIOS />
        {this.ContentView()}
        <SwitchNavigate navigation={this.props.navigation} />

        <AddMenus
          handleClose={() => {
            this.setState({
              isShow: !this.state.isShow,
            });
          }}
          navRouter={this.navRouter}
          isShow={this.state.isShow}
        />
      </React.Fragment>
    );
  }
}
