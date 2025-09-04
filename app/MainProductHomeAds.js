import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {DeviceEventEmitter, View, Image, TouchableOpacity} from 'react-native';
import styles from "./core/styles";
import Display from "./core/Display";
import ImageCache from "./component/ImageCache";
import Swiper from 'react-native-swiper';
import api from "./core/api";
import constant from "./core/constant";
import press from "./core/press";
//import AnalyticsUtil from "./AnalyticsUtil";
import util from "./core/util";
import LinearGradient from "react-native-linear-gradient"

class MainProductHomeAds extends PureComponent<{}> {

  constructor(props) {
    super(props);
    var ad = [];
    if (api.d.advertProductList) {
      ad = api.d.advertProductList;
    }
    this.state = {
      adList: ad,
      adIndex: 0,
      autoplay: true,

      bgColor: '#3e7dd6',
      FirstColor: '#fff',
      SeCondColor: '#fff'
    };
    api.load("advertProductList", this.loadLocalAds);
  }

  // marginTop、width、height
  static defaultProps = {
    onPress: null,
    focus: true,
    color: '#3e7dd6',
    selectedColor: '#FFFFFF',
    selectedBottomColorFirst: '#FFFFFF',
    selectedBottomColorSeconde: '#FFFFFF',
    selectedBackgroundColor: undefined,
    selectedTag: null,
    changeColor: null,
    environmentType: 'default' // default - redmond
  };

  props: {
    onPress: PropTypes.func,
    focus: PropTypes.bool,
    itemHeight: PropTypes.number,
    color: any,
    selectedColor: any,
    selectedBackgroundColor: any,
    selectedTag: any,
    changeColor: PropTypes.func,
    environmentType: PropTypes.string,
    selectedBottomColorFirst: any,
    selectedBottomColorSeconde: any
  };

  componentDidUpdate(): void {
    if (this.swiperRef) {
      this.swiperRef.scrollBy(0, false);
    }
  }

  componentDidMount() {
    const {environmentType} = this.props
    this.listenerHomeAds = DeviceEventEmitter.addListener('mainProductReload', this.reloadEvent);
    if (environmentType === 'redmond') {
      api.advertMerchant(null, "remmend", this.getAdvertList, this.getAdvertList);
    } else {
      if (api.d.city && api.d.city.id) {
        api.advertMerchant(api.d.city.id, "product", this.getAdvertList, this.getAdvertList);
      } else {
        api.advertMerchant(null, "product", this.getAdvertList, this.getAdvertList);
      }
    }
  }

  componentWillUnmount() {
    this.listenerHomeAds.remove();
  }

  loadLocalAds = () => {
    var ads = api.d.advertProductList;
    if (ads) {
      this.setState({adList: ads});
    }
  }

  reloadEvent = (e) => {
    if (api.d.city && api.d.city.id) {
      api.advertMerchant(api.d.city.id, "product", this.getAdvertList, this.getAdvertList);
    } else {
      api.advertMerchant(null, "product", this.getAdvertList, this.getAdvertList);
    }
  }

  getAdvertList = (status, resultCode, message, data) => {
    console.log('广告列表信息：', data)
    if (data) {
      api.d.advertProductList = data
      this.setState({adList: data, adIndex: 0})
      let color = this.props.color
      let colorData = ''
      let reg = /^#([0-9a-fA-F]{6}| [0-9a-fA-F]{8})$/;
      if (this.state.adList && this.state.adList[0] && this.state.adList[0].color1) {
        if (reg.test(this.state.adList[0].color1)) {
          color = this.state.adList[0].color1
        }
        if (this.state.adList[0].color2 && this.state.adList[0].color2.split(',').length > 1) {
          colorData = this.state.adList[0].color2.split(',')
        }
      }
      if (this.props.changeColor) {
        this.props.changeColor(color, colorData)
        this.changeColor(color, colorData)
      }
      api.save('advertProductList', data, (error) => {
      });
    }
  }


  onSwiperIndexChanged = (index) => {
    this.setState({adIndex: index})
    let color = this.props.color
    let colorData = ''
    let reg = /^#([0-9a-fA-F]{6}| [0-9a-fA-F]{8})$/
    if (this.state.adList && this.state.adList[index] && this.state.adList[index].color1) {
      if (reg.test(this.state.adList[index].color1)) {
        color = this.state.adList[index].color1
      }
    }
    if (this.state.adList && this.state.adList[index] && this.state.adList[index].color2) {
      colorData = this.state.adList[index].color2.split(',')
    }
    if (this.props.changeColor) {
      this.props.changeColor(color, colorData)
      this.changeColor(color, colorData)
    }
  }

  changeColor = (color, data) => {
    // this.state.FirstColor, this.state.SeCondColor
    this.setState({
      bgColor: color,
      FirstColor: (data && data[0]) || '#3e7dd6',
      SeCondColor: (data && data[1]) || '#3e7dd6'
    })
  }

  setAutoplay = (play) => {
    this.setState({autoplay: play});
  }

  onPress = (data) => {
    util.adsJumpPage(data);
    if (data && data.pageUrl) {
      //操作埋点
      //AnalyticsUtil.eventCount('T03_' + data.pageUrl);
      //AnalyticsUtil.eventCount('adv_home_produce_top');
    }
  }

  render() {
    const {environmentType} = this.props
    var adList = this.state.adList;
    if (!adList || adList.length == 0) {
      return <View></View>;
    }

    var adImgCache = [];
    var indicateView = [];

    var color = this.props.color;
    var reg = /^#([0-9a-fA-F]{6}| [0-9a-fA-F]{8})$/;
    if (this.props.selectedColor && reg.test(this.props.selectedColor)) {
      color = this.props.selectedColor;
    }


    for (var i = 0; i < adList.length; i++) {
      var index = i;
      if (adList[i].url) {
        var source = api.toSource(adList[i].url);
        if (environmentType === 'default') {
          adImgCache.push(
            <TouchableOpacity style={{marginLeft: Display.w1(16)}} activeOpacity={0.8}
                              onPress={press.onPress(this.onPress, adList[index])} key={"ad" + index}>
              <ImageCache resizeMode={"contain"} borderWidth={0} borderRadius={8} height={Display.w1(100)}
                          width={Display.w1(345)} thumbnailRatio={1} index={index} source={source}></ImageCache>
            </TouchableOpacity>
          )
        } else {
          adImgCache.push(
            <TouchableOpacity style={{marginLeft: Display.w1(16)}} activeOpacity={0.8}
                              onPress={press.onPress(this.onPress, adList[index])} key={"ad" + index}>
              <ImageCache resizeMode={"contain"} borderWidth={0} borderRadius={8} height={Display.w1(128)}
                          width={Display.w1(343)} thumbnailRatio={1} index={index} source={source}></ImageCache>
            </TouchableOpacity>
          )
        }

        indicateView.push(
          <View style={{marginRight: 2, marginLeft: 2}} key={"indicate" + index}>
            <View style={{
              backgroundColor: this.state.adIndex == index ? this.props.color : "#a0a0a0",
              width: Display.w1(16),
              height: Display.w1(2)
            }}></View>
          </View>
        )
      }
    }
    let currentHeight = environmentType === 'default' ? Display.w1(100) : Display.w1(128)
    let BoxHeight = environmentType === 'default' ? Display.w1(126) : Display.w1(148)
    let marginTop = environmentType === 'default' ? Display.w1(6) : -Display.w1(6)
    let FirstColor = this.props.selectedBottomColorFirst
    let SeCondColor = this.props.selectedBottomColorSeconde
    return (
      <View style={[styles.middle, {paddingTop: Display.w1(16), height: Display.w1(154), backgroundColor: "#ffffff"}]}>
        {
          environmentType === 'default' ?
            <View
              style={[styles.absolute, {
                backgroundColor: this.state.bgColor,
                width: constant.WINDOW.width,
                height: Display.w1(96),
                top: 0
              }]}>
              <View style={[styles.absolute, {bottom: 0}]}>
                <Image style={{width: constant.WINDOW.width, height: Display.w1(14)}}
                       source={require('./img/merchant/coverAds.png')}></Image>
              </View>
            </View> :
            <LinearGradient
              colors={[this.state.FirstColor, this.state.SeCondColor]}
              style={[styles.absolute, {width: constant.WINDOW.width, height: Display.w1(96), top: 0}]}>
              <View style={[styles.absolute, {bottom: 0}]}>
                <Image style={{width: constant.WINDOW.width, height: Display.w1(14)}}
                       source={require('./img/merchant/coverAds.png')}></Image>
              </View>
            </LinearGradient>
        }

        {this.isRedmondBgView()}
        <View style={{width: Display.w1(375), height: currentHeight, borderRadius: 8,}}>
          <Swiper ref={(ref) => {
            this.swiperRef = ref;
          }} autoplay={this.state.autoplay} autoplayTimeout={2.5} showsPagination={false}
                  onIndexChanged={this.onSwiperIndexChanged}
                  loop={true}>
            {
              adImgCache
            }
          </Swiper>
        </View>
        <View style={[styles.line, styles.centerView, {marginTop: marginTop, width: Display.w1(345)}]}>
          {indicateView}
        </View>
      </View>
    );
  }

  isRedmondBgView = () => {
    const {environmentType} = this.props
    if (environmentType === 'redmond') {
      return (
        <View style={[styles.absolute, {width: constant.WINDOW.width, height: Display.w1(66), top: 0}]}>
          <Image style={{width: constant.WINDOW.width, height: Display.w1(66)}}
                 source={require('./pages/merchantDragonList/images/bottomBg.png')}></Image>
        </View>
      )
    } else {
      return (<View></View>)
    }
  }

}

export default MainProductHomeAds;
