import React from 'react';
import {View, TouchableOpacity, FlatList, Dimensions, ImageBackground, Image, ActivityIndicator, StyleSheet} from "react-native";
import press from "../core/press";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import util from "../core/util";
import TextView from "../component/TextView";
import Display from "../core/Display";
import ImageRatate from "../card/ImageRatate";

const screenW = Dimensions.get('window').width;

/**
 * 首页-名片-正在直播的头像列表
 *
 * 修改时间 2021-9-4 wyc
 *
 */
class IMMerchantCardItem extends NavView {

  constructor(props) {
    super(props);
    this.state = {
      liveList: [], // 正在直播的列表
      isLoading: true
    };
  }

  componentDidMount() {
    this.load();
    this.timer && clearTimeout(this.timer);
    this.timer = setInterval(() => {
      this.load();
    }, 20000);
  }

  componentWillUnmount() {
    this.timer && clearTimeout(this.timer);
  }

  load = () => {
    if (api.d.user) {
      api.clerk_live_list(api.d.user.id, this.loadLiveSuccess);
    }
  }

  loadLiveSuccess = (status, resultCode, message, data) => {
    if (data) {
      this.setState({liveList: data, isLoading: false})
    }
  }

  //打开直播
  openLive = (data) => {
    if (data && data.merchantUserId && data.merchantCode) {
      util.QueryEnterpriseLiveBroadcastList(data, 1);

    }
  }
  listitem = (data) => {
    var item = data.item;
    var source = null;
    if (item && item.merchantHeadimgUrl && item.merchantHeadimgUrl[0]) {
      source = api.toSource(item.merchantHeadimgUrl[0]);
    }
    var channel = item.channel;
    return (
      <TouchableOpacity onPress={press.onLogin(this.openLive, item)} style={[styles.middle, {
        width: Display.w1(66),
        marginLeft: Display.w1(15),
        marginRight: this.state.liveList.length - 1 === data.index ? Display.w1(15) : 0
      }]}>
        <ImageBackground style={[styles.centerView, {width: Display.w1(44), height: Display.w1(44)}]}
                         source={require("../img/card/circle.png")}>
          <View style={[styles.centerView, {borderRadius: Display.w1(50)}]}>
            <ImageRatate width={Display.w1(40)} height={Display.w1(40)} source={source}></ImageRatate>
          </View>
          {
            channel != null && channel == "1" ?
              <Image source={require("../img/card/icon_brand.png")}
                     style={[styles.absolute, {
                       right: 0,
                       bottom: 0,
                       width: Display.w1(9),
                       height: Display.w1(9)
                     }]}/> : null
          }
          <View
            style={[styles.line, styles.middle, styles.centerView,
              {
                position: 'absolute', width: Display.w1(30), height: Display.w1(14), zIndex: 9,
                bottom: -Display.w1(2),
                left: '50%', backgroundColor: '#F15271', marginLeft: -Display.w1(15),
                borderRadius: 3, borderWidth: Display.w1(2), borderColor: '#fff'
              }]}>
            <TextView style={{fontSize: 7, color: '#fff'}}>直播</TextView>
          </View>
        </ImageBackground>
        <TextView
          fontSize={9}
          style={{marginTop: Display.w1(5), fontSize: 9, color: '#37424D'}}>{item.merchantName}</TextView>

      </TouchableOpacity>
    )
  }
  _keyExtractor = (item, index) => {
    return "live" + index;
  }

  render() {
    const {isLoading} = this.state
    if (isLoading) {
      return <View style={[styles.centerView, styles.line, styles.middle, curStyles.wrap, {height: Display.w1(108)}]}>
        <ActivityIndicator size="small" color="#888888"/>
        <TextView style={{marginLeft: 8}}>
          直播列表加载中
        </TextView>
      </View>
    }
    if (this.state.liveList == null || this.state.liveList.length == 0) {
      return null
    }
    return (
      <View style={curStyles.wrap}>
        <FlatList
          renderItem={this.listitem}
          data={this.state.liveList}
          keyExtractor={this._keyExtractor}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
        />
      </View>
    );
  }
}

export default IMMerchantCardItem;

const curStyles = StyleSheet.create({
  wrap: {
    width: screenW - Display.w1(30),
    borderRadius: Display.w1(12),
    backgroundColor: "#fff",
    marginLeft: Display.w1(15),
    marginTop: Display.w1(16),
    paddingVertical: Display.w1(14),
  }
})

