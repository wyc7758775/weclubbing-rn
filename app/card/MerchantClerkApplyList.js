"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from "react";
import {
  DeviceEventEmitter,
  FlatList,
  Image,
  NativeEventEmitter,
  NativeModules,
  RefreshControl,
  View,
} from "react-native";
import Toast from "react-native-root-toast";
import Divider from "../component/Divider";
import FooterView from "../component/FooterView";
import MultiView from "../component/multiview/index";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import api from "../core/api";
import constant from "../core/constant";
import Display from "../core/Display";
import NavView from "../core/NavView";
import styles from "../core/styles";
import util from "../core/util";
import imUtil from "../message/util/imUtil";
import MainClerkMessageMgr from "../noticemessege/MainClerkMessageMgr";
import MerchantClerkListItemApply from "./MerchantClerkListItemApply";

const calendarManagerEmitter = new NativeEventEmitter(
  NativeModules.HZPushManager
);
class MerchantClerkApplyList extends NavView {
  constructor(props) {
    super(props);

    this.show = true;
    if (
      this.props.navigation.state.params &&
      this.props.navigation.state.params.show
    ) {
      this.show = this.props.navigation.state.params.show;
    }

    this.permissionCode = null;
    if (
      this.props.navigation.state.params &&
      this.props.navigation.state.params.permissionCode
    ) {
      this.permissionCode = this.props.navigation.state.params.permissionCode;
    }

    this.state = {
      status: "content",
      city: api.d.city,
      list: [],
      isRefreshing: false,
    };
    this.joinGroupArr = [];
    this.skip = 0;
    this.limit = 20;
  }

  componentDidMount() {
    // 入群监听
    this.userDidJoinGroup = calendarManagerEmitter.addListener(
      "userDidJoinGroupListen",
      this.userDidJoinGroupListen
    );
    this.load();
  }
  componentWillUnmount() {
    this.userDidJoinGroup && this.userDidJoinGroup.remove();
  }

  load = () => {
    if (this.state.status == "loading") {
      return;
    }
    this.setState({ status: "loading" });
    this.skip = 0;
    if (this.permissionCode) {
      api.clerk_apply_list_permission(
        this.permissionCode,
        this.skip,
        this.limit,
        this.clerkListSuccess,
        this.clerkListError
      );
    } else {
      api.clerk_apply_list(
        this.skip,
        this.limit,
        this.clerkListSuccess,
        this.clerkListError
      );
    }
  };

  loadMore = () => {
    if (this.isLoadMore) {
      return;
    }
    this.isLoadMore = true;
    if (this.FooterView) {
      this.FooterView.setLoadding(true);
    }
    this.skip = this.skip + 1;
    if (this.permissionCode) {
      api.clerk_apply_list_permission(
        this.permissionCode,
        this.skip * this.limit,
        this.limit,
        this.clerkMoreListSuccess,
        this.clerkListError
      );
    } else {
      api.clerk_apply_list(
        this.skip * this.limit,
        this.limit,
        this.clerkMoreListSuccess,
        this.clerkListError
      );
    }
  };

  clerkListSuccess = (status, resultCode, message, data) => {
    var arr = [];
    if (data && data.length > 0) {
      arr = data;
      this.setState({ list: arr, status: "content", isRefreshing: false });
      if (this.FooterView) {
        this.FooterView.setLoadding(false);
        this.FooterView.setEnd(data.length != this.limit);
      }
    } else {
      if (this.FooterView) {
        this.FooterView.setLoadding(false);
        this.FooterView.setEnd(false);
      }
      this.setState({ status: "content", list: [], isRefreshing: false });
    }
  };

  clerkMoreListSuccess = (status, resultCode, message, data) => {
    var arr = this.state.list;
    if (data) {
      arr = arr.concat(data);
      this.setState({ list: arr, status: "content", isRefreshing: false });
    } else {
      this.setState({ status: "content", isRefreshing: false });
    }
    if (this.FooterView) {
      this.FooterView.setLoadding(false);
      this.FooterView.setEnd(data.length != this.limit);
    }
    this.isLoadMore = false;
  };

  clerkListError = (status, resultCode, message, data) => {
    if (this.FooterView) {
      this.FooterView.setLoadding(false);
    }
    this.isLoadMore = false;
    this.setState({ status: "content" });
    Toast.show("获取不到数据", {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM,
    });
  };

  submit = () => {
    //this.openView("MerchantClerkSearch");
  };

  userDidJoinGroupListen = (JoinData) => {
    if (
      JoinData &&
      JoinData.groupId &&
      JoinData.userId &&
      JoinData.owner &&
      api.d.user &&
      JoinData.owner == api.d.user.id &&
      this.comfirmData &&
      this.comfirmData.name &&
      this.comfirmData.name != undefined
    ) {
      if (this.joinGroupArr) {
        let ll = '"';
        let RR = '"';
        let text = "欢迎" + ll + this.comfirmData.name + RR + "加入群聊";
        if (this.joinGroupArr.length == 0) {
          imUtil.joinTheGroupChat(JoinData, text);
          this.joinGroupArr.push(JoinData);
        } else {
          let isRepeat = false;
          for (let i = 0; i < this.joinGroupArr.length; i++) {
            if (this.joinGroupArr[i].userId == JoinData.userId) {
              isRepeat = true; //有重复
            }
          }
          if (!isRepeat) {
            imUtil.joinTheGroupChat(JoinData, text);
            this.joinGroupArr.push(JoinData);
          }
        }
      }
    }
  };

  applyAllowSuccess = (status, resultCode, message, data) => {
    //util.queryThereEnterpriseGroup(this.comfirmData.userId);
    this.setState({ status: "content" });
    this.load();
    Toast.show("通过操作成功", {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM,
    });
    DeviceEventEmitter.emit("MerchantClerkAccept");
    // MessagePushServiceReceive.messageReq();
    MainClerkMessageMgr.clerkApplyNumOp();
  };

  applyRejectSuccess = (status, resultCode, message, data) => {
    this.setState({ status: "content" });
    this.load();
    Toast.show("驳回操作成功", {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM,
    });
    DeviceEventEmitter.emit("MerchantClerkAccept");
    // MessagePushServiceReceive.messageReq();
    MainClerkMessageMgr.clerkApplyNumOp();
  };

  applyError = (status, resultCode, message, data) => {
    this.setState({ status: "content" });
    this.load();
    Toast.show(message, {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM,
    });
  };

  select = (data) => {
    if (data) {
      this.comfirmData = data;
      util.AlertDialog(
        "提示",
        "是否通过" + data.name + "的名片申请？",
        this.comfirmAllow
      );
    }
  };

  reject = (data) => {
    if (data) {
      this.comfirmData = data;
      util.AlertDialog(
        "提示",
        "是否驳回" + data.name + "的名片申请？",
        this.comfirmReject
      );
    }
  };

  comfirmAllow = () => {
    if (this.comfirmData) {
      this.setState({ status: "loading" });
      if (this.permissionCode) {
        api.clerk_apply_merchant_handle(
          this.comfirmData.id,
          1,
          this.permissionCode,
          this.applyAllowSuccess,
          this.applyError
        );
      } else {
        api.clerk_apply_handle(
          this.comfirmData.id,
          1,
          this.applyAllowSuccess,
          this.applyError
        );
      }
    }
  };

  comfirmReject = () => {
    if (this.comfirmData) {
      this.setState({ status: "loading" });
      if (this.permissionCode) {
        api.clerk_apply_merchant_handle(
          this.comfirmData.id,
          0,
          this.permissionCode,
          this.applyRejectSuccess,
          this.applyError
        );
      } else {
        api.clerk_apply_handle(
          this.comfirmData.id,
          0,
          this.applyRejectSuccess,
          this.applyError
        );
      }
    }
  };

  footView = () => {
    if (this.state.list.length > 0) {
      return (
        <FooterView
          ref={(ref) => {
            this.FooterView = ref;
          }}
          callback={this.loadMore}
        ></FooterView>
      );
    } else {
      return <View></View>;
    }
  };
  _keyExtractor = (item, index) => {
    return "mainMerchant" + item.merchantCode + "index" + index;
  };

  flatListItem = (data) => {
    var item = data.item;
    if (item) {
      return (
        <View>
          <MerchantClerkListItemApply
            key={"a" + item.id}
            reject={this.reject}
            onPress={this.select}
            data={item}
          />
          <View
            style={{ marginLeft: Display.w(40), marginRight: Display.w(40) }}
          >
            <Divider
              backgroundColor={"#ffffff"}
              key={"d" + item.id}
              height={Display.w1(10)}
            />
          </View>
        </View>
      );
    }
  };

  _onRefresh() {
    if (this.state.isRefreshing) {
      return;
    }
    this.load();
  }

  /**
   * scrollview滑动的时候
   * @private
   */
  _onScroll(event) {
    if (this.state.isRefreshing) {
      return;
    }
    let y = event.nativeEvent.contentOffset.y;
    let height = event.nativeEvent.layoutMeasurement.height;
    let contentHeight = event.nativeEvent.contentSize.height;
    if (y + height >= contentHeight - 20) {
      this.loadMore();
    }
  }

  renderContentView = () => {
    var title = "申请列表";
    return (
      <View style={styles.container}>
        {this.show ? (
          <TitleBar leftView={this.getBackView()} titleView={title} />
        ) : null}
        <View style={{ marginTop: Display.w1(16) }}></View>
        <FlatList
          renderItem={this.flatListItem}
          data={this.state.list}
          keyExtractor={this._keyExtractor}
          ListFooterComponent={this.footView}
          ListEmptyComponent={
            <View>
              {this.state.list.length == 0 && this.state.status == "content" ? (
                <View
                  style={[
                    styles.middle,
                    styles.center,
                    {
                      height: constant.WINDOW.width,
                      width: constant.WINDOW.width,
                    },
                  ]}
                >
                  <Image
                    source={require("../img/empty/clerkEmpty.png")}
                    style={{ width: Display.w1(160), height: Display.w1(160) }}
                  ></Image>
                  <View style={[{ margin: Display.w1(16) }]}>
                    <TextView style={[styles.fontNomal14]}>
                      暂无人申请！
                    </TextView>
                  </View>
                </View>
              ) : null}
            </View>
          }
          ref={(scrollView) => (this.scrollView = scrollView)}
          refreshControl={
            <RefreshControl
              refreshing={this.state.isRefreshing}
              onRefresh={this._onRefresh.bind(this)}
            />
          }
          onScroll={this._onScroll.bind(this)}
          scrollEventThrottle={50}
        ></FlatList>
      </View>
    );
  };

  render = () => {
    return (
      <MultiView
        status={this.state.status}
        renderContentView={this.renderContentView}
      />
    );
  };

  // render() {
  //     return (
  //         <UserView  view={this.renderView} />
  //     );
  // }
}

export default MerchantClerkApplyList;
