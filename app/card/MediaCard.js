import React from 'react';
import NavView from "../core/NavView";
import press from "../core/press";
import {
  View,
  Dimensions,
  TouchableOpacity,
  Image,
  AppState,
  ToastAndroid,
  Platform, DeviceEventEmitter, Linking, ImageBackground, PanResponder
} from "react-native";
import api from "../core/api";
import util from "../core/util";
import styles from "../core/styles";
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import Display from "../core/Display";
import MultiView from "../component/multiview";
import StatusBarTextColor from "../StatusBarTextColor";
import ArrowLeft from "../component/ArrowLeft";
import AliyunVideo from "../component/AliyunVideo";
import Toast from "react-native-root-toast";
import MediaCardItem from "./MediaCardItem";
import constant from "../core/constant";
import ShareMerchantClerk from "../ShareMerchantClerk";
import {captureRef} from "react-native-view-shot";
import ClerkProductListPop from "./ClerkProductListPop";
import AnimatedBottomView from "../component/AnimatedBottomView";
import Divider from "../component/Divider";
import storage from "../core/storage";
import ShareInvitationStaff from "../ShareInvitationStaff";
import ShareModule from "../component/shareModule";
import radar
  from "../component/radar";
import StatusBar from "../component/StatusBar";
import StatusBarAndroid from "../component/StatusBarAndroid";
import {
  getMerchantInfo
} from './detail/apis/index'
import PopOfLinkMan from "../pages/mainClerk/pages/detail/popOflinkMan";
import JumpWechat from "./JumpWechat";
import PanResponderButton from "../pages/components/PanResponderButton/PanResponderButton";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class MediaCard extends NavView {
  constructor(props) {
    super(props)
    const navigationParams = this.props.navigation.state.params
    this.id = "";
    this.groupId = "";
    this.data = null;
    this.radarScene = '';
    this.userCode = '';
    const merchantCode = navigationParams.merchantCode || (navigationParams.data && navigationParams.data.merchantCode) || ''
    if (navigationParams && navigationParams.data) {
      let data = navigationParams.data;
      this.data = data;
      if (data && data.id) {
        this.id = data.id;
      }
      if (data && data.groupId) {
        this.groupId = data.groupId;
      }
      if (data && data.userCode) {
        this.userCode = data.userCode;
      }
      if (navigationParams.id) {
        this.id = navigationParams.id;
      }
    } else if (navigationParams && navigationParams.id) {
      this.id = navigationParams.id;
    } else if (navigationParams && navigationParams.radarScene) {
      this.radarScene = navigationParams.radarScene;
    }
    let userId = navigationParams.userId || (navigationParams.data && navigationParams.data.userId) || (navigationParams.merchantInfo && navigationParams.merchantInfo.userId) || ''
    this.isMind = userId === api.d.user.id
    this.isOneShelfStore = api.d.user && api.d.user.merchantCode === merchantCode

    this.videoRef = null;
    this.state = {
      currentTime: 0,
      duration: 0,
      disablePanel: false,
      paused: false,
      bFullScreen: false,
      bShowMore: false,
      mpShowMore: false,//名片
      cancel: false,//默认已经收藏
      num: 0,
      id: this.id ? this.id : "",
      dataList: [],
      browList: [],
      productList: [],
      listnum: 0,//商品总数
      productisShow: false,//显示商品列表窗口
      shareShow: false,
      showLine: false,//编辑和删除
      blessingid: "",//祝福语id
      datablessing: [],
      shareInvitation: false,
      follow: false,
      merchantCode,
      isShowWxPhone: false,
      isShowLinkMan: false
    };
    this.pageIndex = 1;
    this.pageLimit = 1;
    this.more = false;
    this.isLoadMore = false;
    this.isRefreshing = false;

    this.player = null;
    this.isSlideChange = false; //进度条是否在拖动

    this.screenW = Dimensions.get('window').width;
    this.screenH = Dimensions.get('window').height;

    this.bottom = Display.w1(Platform.OS === 'ios' && this.screenH > 700 ? 160 : 130);
    if (api.d.MerchantClertInvateBtnY != null && api.d.MerchantClertInvateBtnY != undefined) {
      this.bottom = api.d.MerchantClertInvateBtnY;
    }
    //获取祝福语模板id
    if (this.id && !this.blessingid) {
      storage.getItem(
        "clerkBless" + this.id,
        (error, str) => {
          let data = null;
          try {
            if (str) {
              data = JSON.parse(str);
            }
          } catch (e) {
          }
          this.blessingid = data;
          this.setState({blessingid: data});
          this.getblessing();
        }
      );
    }
  }

  componentDidMount() {
    // this.wuyucunfanrendeyewuluoji()
    this.load();
    //名片查看次数数据采集
    if (this.state.id) {
      api.setClerkCollect({targetId: this.state.id});
    }

    if (this.data && this.data.merchantCode && this.data.merchantCode != "temporary") {
      api.clerk_browsingel_add(this.data.merchantCode || this.state.dataList.merchantCode, this.state.id)
    }
    radar.routingRecord('clerk', this.id);
    // 雷达埋点，每5秒一次
    let startTimestamp = new Date().getTime();
    this.radarCollect(startTimestamp);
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
              scrollEnabled: true
            }
          );
        }
        if (this.refReshControl && Platform.OS === 'android') {
          this.refReshControl.setNativeProps({
              enabled: true
            }
          );
        }
        api.save('MerchantClertInvateBtnY', this.bottom);
      },

      onShouldBlockNativeResponder: (evt, gestureState) => {
        return true;
      },
      onPanResponderGrant: (evt, gestureState) => {
        this.lastDy = 0;
        this.touchState = false;
        if (this.refFlatList) {
          this.refFlatList.setNativeProps({
              scrollEnabled: false
            }
          );
        }
        if (this.refReshControl && Platform.OS === 'android') {
          this.refReshControl.setNativeProps({
              enabled: false
            }
          );
        }
      },
      onPanResponderMove: (evt, gestureState) => {
        if (this.refInvateBtn) {
          let titleHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() : Display.w(StatusBarTextColor.BAR_HEIGHT);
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
              style: {bottom: this.bottom}
            }
          );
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
              scrollEnabled: true
            }
          );
        }
        if (this.refReshControl && Platform.OS === 'android') {
          this.refReshControl.setNativeProps({
              enabled: true
            }
          );
        }
        //点击操作
        if (!this.touchState) {
          this.btnInvateSalesMan();
        }
        api.save('MerchantClertInvateBtnY', this.bottom);
      }
    });
  }

  componentWillUnmount() {
    radar.cancelRadarCollect();
    this.disablePanelTimer && clearTimeout(this.disablePanelTimer);
  }

  wuyucunfanrendeyewuluoji = async (data) => {
    let currentMerchantCode = this.data ? this.data.merchantCode : data.merchantCode
    this.isOneShelfStore = (api.d.user && api.d.user.merchantCode === currentMerchantCode)
    // || (api.d.user  && api.d.user.id === data.parentUserId)
    this.isMind = api.d.user.id === data.userId
    console.warn('333:l', this.isMind)
    try {
      const merchantData = await getMerchantInfo({merchantCode: currentMerchantCode})
      if (!this.isMind) {
        this.setState({
          isShowWxPhone: merchantData.lookEachOther
        })
      } else {
        this.setState({
          isShowWxPhone: true
        })
      }

      if (this.isOneShelfStore) {
        this.setState({
          isShowWxPhone: true
        })
      }
    } catch (e) {
      this.setState({
        isShowWxPhone: true
      })
    }

  }
  radarCollect = (startTimestamp) => {
    if (this.data && this.data.merchantCode && this.data.merchantCode != '' && this.id && this.id != '' && startTimestamp && api.d.user && api.d.user.id) {
      let currentTimestamp = new Date().getTime();
      let params = {};
      params.merchantCode = this.data.merchantCode;
      params.userId = api.d.user && api.d.user.id ? api.d.user.id : '';
      params.clerkId = this.id;
      params.visitor = 'app' + currentTimestamp + 'abc', //游客标识：客户端+一串时间戳+随机字符串 例如：app2937489757987abc
        params.scene = this.radarScene != '' ? this.radarScene + this.data.merchantCode : 'APP' + this.data.merchantCode; //进入详情的上一页，类别+商家code，例如live202342987472599
      params.sceneDT = '0'; //进入详情的上一页，具体的id，例如名片id，动态id，商家主页的商家code，直播间的商家code
      params.progress = 100; //当前页面浏览进度，页面深度，传1，20，30，100等整数
      params.pageDescribe = '名片详情'; //页面中文描述
      params.higherLevelCode = this.userCode; //分享到IM才有
      radar.getOfCurrentRadar('clerk', params, startTimestamp);
    }
  }
  btnInvateSalesMan = () => {
    if (this.state.dataList && this.state.dataList.merchantStatus == 3) {
      if (this.state.dataList.merchantCode && api.d.user.merchantCode && this.state.dataList.merchantCode == api.d.user.merchantCode) {
        DeviceEventEmitter.emit('showPastDuePay');
      } else {
        Toast.show('企业已过期，部分功能暂时无法使用！');
      }
    } else {
      var clerkStatus = util.clerkStatus(this.state.dataList);
      if (!clerkStatus.accept) {
        if (clerkStatus.discript) {
          Toast.show(clerkStatus.discript + "，不能分享邀请", {
            duration: Toast.durations.SHORT,
            position: Toast.positions.CENTER
          });
        } else {
          Toast.show("名片状态失效，不能分享邀请", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
        return;
      }

      this.setState({shareInvitation: true});
    }
  }
  _handleAppStateChange = (nextAppState) => {
    //切换到后台暂停播放

    if (AppState.currentState == "background") {
      this.setState({paused: true});
      this.pause();
    } else if (AppState.currentState == "active") {
      this._onEnd();
    }
  }
  //获取祝福语
  getblessing = () => {
    if (this.blessingid) {
      api.userShareGet(this.blessingid, this.getBlessingSuccess, this.loadBlessingError);
    }
  };
  getBlessingSuccess = (status, resultCode, message, data) => {
    if (data) {
      this.setState({datablessing: data});
    }
  }

  loadBlessingError = (status, resultCode, message, data) => {
  }
  //获取数据
  load = () => {
    if (this.state.id) {
      this.setState({status: 'loading'});
      api.clerk_info(this.state.id, this.loadSuccess, this.loadError);
    }

  };


  loadSuccess = (status, resultCode, message, data) => {
    console.log('这里是来这MediaCard的数据：', data)
    if (data && data != null && data != undefined && data != "-1") {
      //防止从群聊中进来名片被改了类型
      this.setState({dataList: data});
      this.loadbrow();//获取浏览人数
      this.loadProductEvent();//获取商品

      this.wuyucunfanrendeyewuluoji(data)
      if (data.userId && api.d.user && data.userId != api.d.user.id && data.status === 1 && data.merchantStatus != '0') {
        // 名片是否收藏
        api.clerk_check_follow(data.id, this.clerkCheckInfoSuccess);
      }
    } else if (data == "-1") {
      Toast.show("该名片已删除", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
      this.exitView()
    }
  }
  loadError = (status, resultCode, message, data) => {
    this.setState({status: 'content'});
    if (Platform.OS === 'android') {
      ToastAndroid.show("获取数据失败，" + message, ToastAndroid.SHORT);
    } else {
      Toast.show("获取数据失败， " + message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});

    }
  };
  //获取浏览数据数据
  loadbrow = () => {
    if (this.state.id) {
      this.setState({status: 'loading'});
      api.clerk_brow_records(this.state.id, this.browSuccess, this.loadError);
    }

  };
  browSuccess = (status, resultCode, message, data) => {
    this.setState({status: 'content'});
    if (data && data != null && data != undefined) {

      this.setState({browList: data});
    }
  }

  //获取商品列表
  loadProductEvent = () => {
    if (this.state.dataList) {
      if (this.isRefreshing) {
        return;
      }
      this.isRefreshing = true;
      this.pageIndex = 1;
      var params = {};
      params.storeCode = this.state.dataList.merchantCode;
      params.pageIndex = this.pageIndex;
      params.pageLimit = this.pageLimit;
      params.sortType = 'customize';
      params.sortOrder = 'asc';
      if (Platform.OS === "ios" && api.d.event_hidden == 1) {
        params.excludedProductTypeCodes = JSON.stringify(['virtual']);
        params.hidden = 1;
      }
      api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
      this.setState({status: 'loading'});
    }
  }
  //获取商品列表
  loadMoreProductEvent = () => {
    if (this.data) {
      if (!this.more) {
        return;
      }
      if (this.isLoadMore) {
        return;
      }
      this.pageIndex = this.pageIndex + 1;
      this.isLoadMore = true;

      var params = {};
      if (this.data && this.data.merchantCode && this.data.merchantCode != '') {
        params.storeCode = this.data.merchantCode;
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        params.sortType = 'customize';
        params.sortOrder = 'asc';
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
          params.excludedProductTypeCodes = JSON.stringify(['virtual']);
          params.hidden = 1;
        }
        api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
        this.setState({status: 'loading'});
      }
    }
  }
  internalRewardEventPageSuccess = (status, resultCode, message, data) => {
    if (data) {
      var list = this.state.productList;
      if (data && data.list) {
        if (data.index <= 1) {
          list = data.list;
        } else if (data.list.length) {
          list = list.concat(data.list);
        }
      }

      this.pageIndex = data.index;
      this.pageLimit = data.limit;
      this.more = data.index < data.page;
      this.isRefreshing = false;
      this.isLoadMore = false;
      this.setState({productList: list, listnum: list.length, status: 'content'});
      if (list.length > 0) {
        this.setState({bShowMore: !this.state.bShowMore, mpShowMore: false});
      }
    } else {
      this.more = false;
      this.isRefreshing = false;
      this.isLoadMore = false;
      this.setState({status: 'content'});
    }
  }
  internalRewardEventPageError = (status, resultCode, message, data) => {
    this.more = false;
    this.isRefreshing = false;
    this.isLoadMore = false;
    this.setState({status: 'content'});
  }


  //是否收藏的
  clerkCheckInfoSuccess = (status, resultCode, message, data) => {
    if (data != null && data != undefined) {
      this.setState({follow: data});
      if (data == false) {
        var params = {};
        let userId = api.d.user.id;
        let merchantCode = null;
        let id = this.state.id;
        if (this.state.dataList) {
          merchantCode = this.state.dataList.merchantCode;
          id = this.state.dataList.id;
        }
        params.userId = userId;
        params.clerkId = id;
        params.merchantCode = merchantCode;
        if (merchantCode && (merchantCode != "temporary") && (merchantCode != "undefined")) {
          if (this.data && this.data.merchantStatus != 3) {
            api.clerk_situation_add_clerk(params, this.CollectionSuccess, this.CollectionError);
          }
        }
      }
    }
  }

  // 名片收藏
  btnCollection = () => {
    let {dataList, follow} = this.state;
    if (dataList) {
      let userId = api.d.user.id;
      let merchantCode = dataList.merchantCode;
      let clerkId = dataList.id;
      if (follow == true) {
        var clerIdsArr = [clerkId];
        var QrDataStr = JSON.stringify(clerIdsArr);
        var params = {};
        params.clerkIds = QrDataStr;
        api.clerk_situation_delete_ids(params, this.CollectionSuccess, this.CollectionError);
      } else {
        if (dataList && dataList.merchantStatus == 3) {
          Toast.show("收藏失败，该名片所属企业已失效", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
          return;
        } else {
          var params = {};
          params.userId = userId;
          params.clerkId = clerkId;
          params.merchantCode = merchantCode;
          if (merchantCode && (merchantCode != "temporary") && (merchantCode != "undefined")) {
            api.clerk_situation_add_clerk(params, this.CollectionSuccess, this.CollectionError);
          }
        }
      }
    }
  }

  CollectionSuccess = (status, resultCode, message, data) => {
    if (this.state.follow == true) {
      Toast.show("取消成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    } else {
      Toast.show("收藏成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    //Toast.show("收藏成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    this.setState({follow: !this.state.follow});

  }
  CollectionError = (status, resultCode, message, data) => {
    if (this.state.follow == true) {
      Toast.show("取消失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    } else {
      Toast.show("收藏失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
  }


  //上拉刷新
  _onRefresh() {
    if (this.isLoadMore) {
      return;
    }
    if (this.data && this.data.merchantCode != "temporary" && this.data.status != 2) {
      this.loadProductEvent();
    }

  }

  /**
   * scrollview滑动的时候
   * @private
   */
  _onScroll = (event) => {
    if (this.isLoadMore || !this.more || this.isRefreshing) {
      return;
    }
    let y = event.nativeEvent.contentOffset.y;
    let height = event.nativeEvent.layoutMeasurement.height;
    let contentHeight = event.nativeEvent.contentSize.height;
    if (y + height >= contentHeight - 20) {
      if (this.state.dataList && this.state.dataList.merchantCode != "temporary" && this.state.dataList.status != 2) {
        this.loadMoreProductEvent();
      }
    }
  }

  //播放按钮隐藏显示
  tooglePanel = () => {
    this.disablePanelTimer && clearTimeout(this.disablePanelTimer);
    this.disablePanelTimer = null;
    var disablePanel = this.state.disablePanel;
    if (disablePanel) {
      if (this.videoRef) {
        this.videoRef.resume();
      }
      //显示
      this.disablePanelTimer = setTimeout(this.tooglePanel, 5000);
    } else {
      //隐藏
      if (this.videoRef) {
        this.videoRef.pause();
      }
    }
    this.setState({bShowMore: false, mpShowMore: false, disablePanel: !disablePanel});
  }

  isShowWxPhoneToad = () => {
    if (this.state.isShowWxPhone || this.isMind || this.isOneShelfStore) return true
    Toast.show('该名片企业设置了不可相互查看名片', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
    return false
  }
  //0 购买图片 1 收藏 2 名片 3 拨打手机 4 分享 5 取消收藏 6 分享名片 7点击商品 8 点击进入店铺 9进入直播间
  onckshow = (num) => {
    var str = "";
    if (num == 0) {

      if (this.state.listnum > 0) {
        this.setState({bShowMore: !this.state.bShowMore, mpShowMore: false});
      } else {
        if (Platform.OS === 'android') {
          ToastAndroid.show("该商家没有发布商品", ToastAndroid.SHORT);
        } else {
          Toast.show("该商家没有发布商品", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
      }


    } else if (num == 1 || num == 5) {
      this.btnCollection();
      //生成原生view后要重新测量一次view，不然会被切割
    } else if (num == 2) {
      this.setState({mpShowMore: !this.state.mpShowMore, bShowMore: false});
    } else if (num == 3) {
      if (!this.isShowWxPhoneToad()) return
      this.setState({
        isShowLinkMan: !this.state.isShowLinkMan
      })
    } else if (num == 4) {
      str = "分享";
    } else if (num == 6) {
      str = "分享名片";
      if (!this.isShowWxPhoneToad()) return
      //分享函数
      this.shareClerkView();
    } else if (num == 7) {
      //点击商品
      // if(this.clerkProductPop){
      //     this.clerkProductPop.show();
      // }
      if (this.videoRef) {
        this.videoRef.pause();
      }
      this.setState({bShowMore: false, mpShowMore: false, productisShow: true});
    } else if (num == 8) {
      //点击进入店铺
      this.setState({bShowMore: false, mpShowMore: false, productisShow: true});
      if (this.state.dataList && this.state.dataList.merchantCode && this.state.dataList.merchantCode != "temporary") {
        this.openView("GuideRealEstate", {
          code: this.state.dataList.merchantCode,
          defSelectPageName: 'news',
          fromClerkStyle: true
        });
      }
    } else if (num == 9) {
      //直播跳转
      let d = this.state.dataList;
      if (d && d.merchantUserId && d.merchantCode) {
        util.QueryEnterpriseLiveBroadcastList(d, 1);
        if (this.videoRef) {
          this.videoRef.pause();
        }
      }
    }

    // //生成原生view后要重新测量一次view，不然会被切割
    // if(this.rootView && Platform.OS === 'android'){
    //     this.rootView.measure((x, y, width, height)=>{
    //     });
    // }


  }

  //分享前截图作为卡片
  shareClerkView = () => {
    var clerkStatus = util.clerkStatus(this.state.dataList);
    if (!clerkStatus.accept) {
      if (clerkStatus.discript) {
        if (Platform.OS === 'android') {
          ToastAndroid.show(clerkStatus.discript + "，暂不能分享", ToastAndroid.SHORT);
        } else {
          Toast.show(clerkStatus.discript + "，暂不能分享", {
            duration: Toast.durations.SHORT,
            position: Toast.positions.CENTER
          });
        }

      } else {
        if (Platform.OS === 'android') {
          ToastAndroid.show("名片状态失效，暂不能分享", ToastAndroid.SHORT);
        } else {
          Toast.show("名片状态失效，暂不能分享", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});

        }
      }
      return;
    }


    var name = "";
    if (this.state.dataList) {
      if (this.state.dataList.merchantShortName && this.state.dataList.merchantShortName.length > 0 && this.state.dataList.name) {
        name = this.state.dataList.merchantShortName + " " + this.state.dataList.name;
      } else if (this.state.dataList.merchantName && this.state.dataList.merchantName.length > 0 && this.state.dataList.name) {
        name = this.state.dataList.merchantName + " " + this.state.dataList.name;
      } else if (this.state.dataList.company && this.state.dataList.company.length > 0 && this.state.dataList.name) {
        name = this.state.dataList.company + " " + this.state.dataList.name;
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
    //先默认一张商家图片
    this.clerkImgUrl = this.state.dataList && this.state.dataList.merchantBgUrls && this.state.dataList.merchantBgUrls.length > 0 ? this.state.dataList.merchantBgUrls[0] : "";
    if (this.clerkView) {
      captureRef(this.clerkView, {
        format: "png",
        quality: 0.8,
        result: "tmpfile",
        width: 200,
        height: 160,
        snapshotContentContainer: false,
      }).then(
        (uri) => {
          if (Platform.OS === 'ios') {
            this.clerkImgUrl = 'file:///' + uri;
          } else {
            this.clerkImgUrl = uri;
          }
          this.setState({shareShow: true, status: "content"});
        }
      ).catch(
        (error) => {
          this.setState({shareShow: true, status: "content"});
        }
      );
    }
  }
  //测量高度
  _onLayout = (e) => {
    let {x, y, width, height} = e.nativeEvent.layout;
    this.screenH = height;
  }

  //删除和编辑名片
  delSuccess = (status, resultCode, message, data) => {
    this.setState({status: 'content'})
    if (Platform.OS === 'android') {
      ToastAndroid.show("删除成功", ToastAndroid.SHORT);
    } else {
      Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    util.leaveGroupManager(this.groupId);
    DeviceEventEmitter.emit("MerchantClerkDel");
    this.exitView();
  }

  delError = (status, resultCode, message, data) => {
    this.setState({status: 'content'})
    if (Platform.OS === 'android') {
      // ToastAndroid.show("删除失败",ToastAndroid.SHORT);
    } else {
      // Toast.show("删除失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
  }

  deleteClerk = () => {
    this.setState({showLine: false});
    util.AlertDialog("提示", "是否要删除该名片", this.comfirmDel);

  }
  comfirmDel = () => {
    if (this.state.dataList) {
      this.setState({status: 'loading'})
      if (this.state.dataList.merchantCode === "temporary") {
        // 删除临时名片
        if (api.d.user && this.state.dataList.userId == api.d.user.id) {
          api.clerk_temporary_delete(this.id, api.d.user.id, this.state.dataList.merchantCode, this.delSuccess, this.delError);
        }
      } else {
        api.clerk_apply_merchant_del(this.id, this.state.dataList.merchantCode, this.delSuccess, this.delError);
      }

    }
  }

  editClerk = () => {
    this.setState({showLine: false});
    let data = this.state.dataList;
    if (this.state.datablessing && this.state.datablessing.content) {
      data['blessing'] = this.state.datablessing.content;
    }
    this.changeView("SelectCardTemplate", {data: data});
  }

  showList = () => {
    if (this.state.showLine) {
      if (this.animateLineView) {
        this.animateLineView.destory();
      }
      //this.setState({showLine:false});
    } else {
      this.setState({showLine: true});
    }

  }

  _onProgress = ({currentTime}) => {
    if (!this.isSlideChange) {
      this.setState({currentTime});
    }
  };

  _onLoadStart = (...args) => {
    this.setState({status: 'loading'});
  };

  _onLoad = ({duration}) => {
    if (!this.disablePanelTimer) {
      this.disablePanelTimer = setTimeout(this.tooglePanel, 5000);
    }
    this.setState({duration: duration, status: 'content'});
  };

  _onEnd = () => {
    this.setState({paused: true, currentTime: 0});
  };

  onAudioFocusChanged = () => {
    this.setState({paused: true});
  };


  btnPause = () => {
    var bPause = this.state.paused;
    this.setState({paused: !bPause});
  }

  btnFullScreen = () => {
    var bFullScreen = this.state.bFullScreen;
    if (!bFullScreen) {
      //横屏
      Orientation.lockToLandscapeRight();
    } else {
      //竖屏
      // Orientation.lockToLandscapeRight();
      Orientation.lockToPortrait();
    }
    this.setState({bFullScreen: !bFullScreen});
  }

  formatTime = (time = 0) => {
    const {showRemainingTime, duration} = this.state;
    const symbol = showRemainingTime ? "-" : "";
    time = Math.min(Math.max(time, 0), duration);
    const minutes = time / 60;
    const seconds = time % 60;

    var formattedMinutes = Math.floor(minutes).toFixed(0);
    var formattedSeconds = Math.floor(seconds).toFixed(0);
    if (formattedSeconds < 10) {
      formattedSeconds = '0' + formattedSeconds;
    }
    return `${symbol}${formattedMinutes}:${formattedSeconds}`;
  };

  //退出界面
  exitView = () => {

    var bFullScreen = this.state.bFullScreen;
    if (bFullScreen) {
      Orientation.lockToPortrait();
      this.setState({bFullScreen: !bFullScreen});
      return;
    }
    if (!this.isExit) {
      this.isExit = true;
      DeviceEventEmitter.emit('NavView', {func: 'pop'});
    }
  };
  //打开图片
  openimage = (data) => {
    if (this.state.dataList && this.state.dataList.headimg) {
      this.openView("MediaPageView", {list: [this.state.dataList.headimg], index: 0})
    }
  }
  _keyExtractor = (item, index) => {
    return "index" + item.id;
  }
  flatListItem = (data) => {
    var item = data.item;
    var isMine = false;
    if (this.state.dataList && api.d.user && this.state.dataList.userId == api.d.user.id) {
      isMine = true;
    }
    var parentUserId = null;
    var isParent = false;
    if (this.state.dataList && this.state.dataList.parentUserId) {
      parentUserId = this.state.dataList.parentUserId;
      if (api.d.user && api.d.user.id == this.state.dataList.parentUserId) {
        isParent = true;
      }
    }
    var clerk_node = '';
    if (this.state.dataList && this.state.dataList.userCode) {
      clerk_node = this.state.dataList.userCode;
    }


    if (item) {
      return (
        <MediaCardItem data={item} clerk_node={clerk_node} isParent={isParent} isMineClerk={isMine}
                       onPressShare={this.shareProduct} parentUserId={parentUserId}
                       role={this.state.dataList.role}/>
      )
    }
  }


  //头部状态栏
  renderTitle = () => {
    if (this.state.disablePanel) {
      return null;
    }
    var titleHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() : Display.w(StatusBarTextColor.BAR_HEIGHT);
    return (
      <View
        style={[{
          position: "absolute",
          top: 0,
          left: 0,
          zIndex: 9999,
          paddingLeft: Display.w1(15),
          paddingRight: Display.w1(15),
          width: "100%",
          height: Display.w1(50) + titleHeight,
          flexDirection: "row",
        }, styles.middle]}
      >
        <TouchableOpacity style={{padding: Display.w1(15)}} onPress={press.onPress(this.exitView)}>
          <ArrowLeft width={Display.w1(10)} height={Display.w1(15)} stroke={'#ffffff'}/>
        </TouchableOpacity>
        <View style={[styles.centerView, {flex: 1, marginLeft: Display.w1(10), marginRight: Display.w1(10)}]}>
          <TextView style={{fontSize: 18, color: '#ffffff'}} ellipsizeMode={"tail"}
                    numberOfLines={1}>智能名片</TextView>
        </View>
        <View style={{width: Display.w1(40)}}/>
      </View>
    );
  }

  renderContentView = () => {
    if (this.state.dataList.length == 0) {
      return <View></View>
    }

    var routeName = 'MediaCard'
    var scenes = api.d.scenes;
    if (scenes && scenes.length > 0) {
      if (scenes[scenes.length - 1].route.routeName) {
        routeName = scenes[scenes.length - 1].route.routeName;
      }
    }

    //取商品第一个item

    //是否在直播中
    var live = 0;
    if (this.state.dataList && this.state.dataList.live) {
      live = this.state.dataList.live;
    }

    let clerkValid = false;
    let ckerkStatus = util.clerkStatus(this.state.dataList);
    if (ckerkStatus.accept) {
      clerkValid = true;
    }
    var merchantBg = null;
    if (this.state.dataList && this.state.dataList.merchantBgUrls && this.state.dataList.merchantBgUrls.length > 0) {
      merchantBg = util.resizeImg(this.state.dataList.merchantBgUrls[0], 500, 400, 'fill');
    }
    var titleString = '';
    if (this.state.dataList && this.state.dataList.merchantName) {
      titleString = this.state.dataList.merchantName + ",诚邀您的加入！";
    }
    var image = null;
    var stringPrice = 0;//价格
    var listnum = 0;
    var productname = "";

    if (this.state.productList && this.state.productList.length > 0) {
      var itemdata = this.state.productList[0];
      if (itemdata.fileJson) {
        var file = JSON.parse(itemdata.fileJson);
        image = api.toSource(file.illustration[0]);
      }

      //0 到店 1 物流
      var typeView = 0;
      var strProductType = "物流";
      if (itemdata.product && itemdata.product.typeCode) {
        if (itemdata.product.typeCode == "service") {
          typeView = 0;
          strProductType = "到店";
        } else if (itemdata.product.typeCode == "logistics") {
          typeView = 1;
          if (itemdata.addressType && itemdata.addressType == 'merchant') {
            typeView = 0;
            strProductType = "物流";
          }
        } else if (itemdata.product.typeCode == "virtual") {
          typeView = 2;
          strProductType = "虚拟";
        } else if (itemdata.product.typeCode == "deposit") {
          typeView = 3;
          strProductType = "定金";
        }
      }

      //购买人数
      var total = itemdata.total;
      //标题
      var titlename = itemdata.title;
      //取价格
      stringPrice = itemdata.minPriceYuan;

    }
    let dataList = this.state.dataList
    var numcount = dataList.hot;
    var arr = [];
    if (this.state.browList && this.state.browList.length > 0) {
      if (this.state.browList.length < 7) {
        for (var i = 0; i < this.state.browList.length; i++) {
          arr.push(
            <View key={"it" + i} style={[styles.line, styles.middle, {
              marginLeft: Display.w1(i == 0 ? 0 : -5),
              height: Display.w1(30)
            }]}>
              <ImageCache source={api.toSource(this.state.browList[i].headimg)} thumbnailRatio={0.4}
                          borderRadius={Display.w1(10)} width={Display.w1(20)} height={Display.w1(20)}
                          quality={50}/>
            </View>
          )
        }
      } else {
        for (var i = 0; i < 7; i++) {
          if (i != 6) {
            arr.push(
              <View key={"it" + i} style={[styles.line, styles.middle, {
                marginLeft: Display.w1(i == 0 ? 0 : -5),
                height: Display.w1(30)
              }]}>
                <ImageCache source={api.toSource(this.state.browList[i].headimg)} thumbnailRatio={0.4}
                            borderRadius={Display.w1(10)} width={Display.w1(20)} height={Display.w1(20)}
                            quality={50}/>
              </View>
            )
          } else {
            arr.push(
              <View key={"it" + i} style={[styles.line, styles.middle, {
                marginLeft: Display.w1(-5),
                height: Display.w1(30)
              }]}>
                <Image source={require("../img/icon/messegeIm.png")} thumbnailRatio={0.4}
                       borderRadius={Display.w1(10)} width={Display.w1(20)} height={Display.w1(20)}
                       quality={50}/>
              </View>
            )
          }

        }
      }

    }
    var str = this.isLoadMore ? "正在加载" : "点击加载更多";
    let rightView = null;
    if (this.state.dataList && api.d.user && this.state.dataList.userId == api.d.user.id) {
      rightView = <TouchableOpacity
        style={[styles.centerView, {marginLeft: Display.w1(15), width: Display.w1(80), height: Display.w1(36)}]}
        onPress={this.showList}>
        <Image source={require("../img/mine/more.png")}
               style={{resizeMode: "contain", width: Display.w1(30), height: Display.w1(30)}}></Image>
      </TouchableOpacity>
    }
    let bottomArray = ['名片商城', '微信', '朋友圈', '链接']
    let exterArray = ['海报']
    if (this.state.productList && this.state.productList.length > 0) {
      bottomArray = [...bottomArray, ...exterArray]
    }


    return (
      <View style={[styles.container]}>
        <View style={[styles.absolute, {top: 0}]}>
          <StatusBar isWhite={true}/>
          <StatusBarAndroid isWhite={true}/>
        </View>
        {/*这个是名片分享的卡片样式，不显示在界面*/}
        <View ref={(ref) => {
          this.clerkView = ref
        }} style={[styles.absolute, styles.centerView, styles.line, styles.container, styles.flex, {
          top: -800,
          width: Display.w1(275),
          height: Display.w1(220),
          marginLeft: Display.w1(15),
          marginRight: Display.w1(15),
          backgroundColor: '#ffffff'
        }]}>
          <Image style={[styles.absolute, {
            resizeMode: "stretch",
            width: Display.w1(275),
            height: Display.w1(220)
          }]}
                 source={dataList.clerkskinUrl ? api.toSource(dataList.clerkskinUrl) : require('../img/card/swmp.png')}/>
          <View
            style={[styles.absolute, styles.centerView, {width: Display.w1(275), height: Display.w1(163)}]}>
            <View style={[styles.line, styles.middle, {
              marginTop: Display.w1(10),
              width: Display.w1(240),
              height: Display.w1(42)
            }]}>
              <View style={[styles.editLine, {
                width: Display.w1(42),
                height: Display.w1(42),
                borderRadius: Display.w1(10),
                borderStyle: "solid",
                borderWidth: 2,
                borderColor: "#ffffff",
                overflow: 'hidden'
              }]}>
                <Image style={{width: Display.w1(40), height: Display.w1(40)}}
                       source={{uri: dataList.headimg}}/>
              </View>
              <View
                style={[{width: Display.w1(130), height: Display.w1(40), marginLeft: Display.w1(10)}]}>
                <View style={[styles.line, styles.middle, {width: Display.w1(130)}]}>
                  <TextView ellipsizeMode={"tail"} numberOfLines={1}
                            style={[styles.fontWhite16, {width: Display.w1(56)}]}>{dataList.name}</TextView>
                  <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontWhite12, {
                    marginLeft: 4,
                    width: Display.w1(60),
                    marginTop: 2
                  }]}>{dataList.position}</TextView>
                </View>
                <TextView ellipsizeMode={"tail"} numberOfLines={1}
                          style={[styles.fontWhite12, {marginTop: 2}]}>{dataList.phone}</TextView>
              </View>
              <View style={{flex: 1}}></View>
              <View style={{
                width: Display.w1(1),
                height: Display.w1(30),
                backgroundColor: "#ffffff",
                marginLeft: Display.w1(10)
              }}/>
              <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {
                this.onckshow(3)
              })}>
                <View style={[styles.centerView, {
                  width: Display.w1(30),
                  height: Display.w1(30),
                  marginLeft: Display.w1(10)
                }]}>
                  <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                         source={require('../img/card/phone.png')}/>
                </View>
              </TouchableOpacity>
            </View>
            <View style={[{width: Display.w1(240), height: Display.w1(90), marginTop: Display.w1(20)}]}>
              {
                dataList.wx ?
                  <TextView ellipsizeMode={"tail"} numberOfLines={1}
                            style={[styles.fontWhite12, styles.marginTop12]}>微信：{this.state.isShowWxPhone ? dataList.wx : '-----------'}</TextView> : null
              }
              <TextView ellipsizeMode={"tail"} numberOfLines={1}
                        style={[styles.fontWhite12, styles.marginTop12]}>公司：{util.filter365Name(dataList.company)}</TextView>
              <TextView ellipsizeMode={"tail"} numberOfLines={2}
                        style={[styles.fontWhite12, styles.marginTop12]}>地址：{dataList.merchantAddr}</TextView>
            </View>
          </View>
        </View>

        <TouchableOpacity style={[styles.container, {backgroundColor: '#000000'}]} activeOpacity={1}
                          onPress={press.onPress(this.tooglePanel)}>
          <AliyunVideo onPress={this.tooglePanel} ref={ref => {
            this.videoRef = ref;
          }} titleStr={"智能名片"} paused={this.state.paused} showTitle={true} showTimeLine={false}
                       source={api.toSource(dataList.videoUrl)}/>
        </TouchableOpacity>
        {/*<View style={[styles.absolute, {top: Display.w1(20), right: 0}]}>*/}
        {/*    {rightView}*/}
        {/*</View>*/}

        <View style={[styles.absolute, styles.line, {
          width: screenW,
          paddingTop: Display.w1(15),
          bottom: Display.w1(22),
          backgroundColor: "rgba(0, 0, 0, 0.4)"
        }]}>
          <TouchableOpacity
            style={[styles.line, {width: Display.w1(44), height: Display.w1(44), marginLeft: Display.w1(15)}]}
            onPress={press.onPress(() => {
              this.onckshow(0)
            })}>
            <Image style={{width: Display.w1(44), height: Display.w1(44)}}
                   source={require("../img/card/shopping_bt.png")}></Image>
          </TouchableOpacity>
          <View style={styles.flex}/>
          <View style={[styles.line, styles.bottom, {marginRight: Display.w1(20)}]}>
            {
              this.state.dataList && api.d.user && this.state.dataList.userId == api.d.user.id ?
                <TouchableOpacity onPress={press.onPress(() => {
                  this.setState({showLine: !this.state.showLine})
                })} style={[styles.line, styles.middle, {width: Display.w1(32), height: Display.w1(32)}]}>
                  <Image style={{width: Display.w1(32), height: Display.w1(32)}}
                         source={require("../img/card/icon_meida_more.png")}/>
                </TouchableOpacity> : null
            }
            <View style={{width: 20}}></View>
            <TouchableOpacity onPress={press.onPress(() => {
              this.onckshow(2)
            })} style={[styles.line, styles.middle, {width: Display.w1(32), height: Display.w1(32)}]}>
              <Image style={{width: Display.w1(32), height: Display.w1(32)}}
                     source={require("../img/card/icon_business_card.png")}></Image>
            </TouchableOpacity>
            <View style={{width: 20}}></View>
            <TouchableOpacity onPress={press.onPress(() => {
              this.onckshow(3)
            })} style={[styles.line, styles.middle, {width: Display.w1(32), height: Display.w1(32)}]}>
              <Image style={{width: Display.w1(32), height: Display.w1(32)}}
                     source={require("../img/card/icon_phone.png")}></Image>
            </TouchableOpacity>
            <View style={{width: 20}}></View>
            <TouchableOpacity onPress={press.onPress(() => {
              this.onckshow(6)
            })} style={[styles.line, styles.middle, {width: Display.w1(32), height: Display.w1(32)}]}>
              <Image style={{width: Display.w1(32), height: Display.w1(32)}}
                     source={require("../img/card/icon_meida_share.png")}></Image>
            </TouchableOpacity>
            {
              live == 1 ?
                <TouchableOpacity onPress={press.onLogin(() => {
                  this.onckshow(9)
                })} style={[styles.line, styles.middle, {
                  width: Display.w1(32),
                  height: Display.w1(32),
                  marginLeft: Display.w1(20)
                }]}>
                  <View>
                    <Image style={{width: Display.w1(32), height: Display.w1(32)}}
                           source={require("../img/card/icon_video.png")}></Image>
                  </View>
                </TouchableOpacity> : null
            }
          </View>
        </View>
        {
          this.state.browList.length > 0 ? <View
            style={[styles.absolute, styles.line, styles.top, styles.middle, {
              marginLeft: Display.w1(15),
              marginTop: Display.w1(80),
              flexWrap: "wrap"
            }]}>
            {arr}
            <View style={[styles.middle, {
              height: Display.w1(22),
              padding: Display.w1(5),
              marginLeft: Display.w1(15),
              borderRadius: Display.w1(11),
              backgroundColor: "rgba(0, 0, 0, 0.4)"
            }]}>
              <TextView style={styles.fontWhiteTitle10}>已有{numcount}人浏览</TextView>
            </View>
          </View> : null
        }
        {/*!this.state.mpShowMore? this.state.bShowMore?*/}
        {
          !this.state.mpShowMore ? <View style={[styles.absolute, styles.left, {
            left: 0,
            bottom: Display.w1(80),
            marginLeft: Display.w1(15),
            backgroundColor: 'transparent'
          }]}>
            {
              this.state.datablessing && this.state.datablessing.content != null ? <View style={[{
                width: Display.w1(208), height: Display.w1(60), left: 0, marginBottom: Display.w1(10),
                padding: Display.w1(5),
                borderRadius: 8,
                backgroundColor: "rgba(0, 0, 0, 0.4)"
              }]}>
                <TextView
                  style={styles.fontWhiteTitle10}>{this.state.datablessing.content ? this.state.datablessing.content : ""}</TextView>
              </View> : null
            }
            {
              this.state.bShowMore ? <View>
                <TouchableOpacity onPress={press.onPress(() => {
                  this.onckshow(7)
                })}>
                  <View style={styles.left}>
                    <View style={[styles.line, styles.container, styles.centerView, styles.flex, {
                      width: Display.w1(260),
                      height: Display.w1(110),
                      padding: 5,
                      borderRadius: 10,
                      backgroundColor: '#ffffff',
                    }]}>
                      <View style={[styles.line, {width: Display.w1(230)}]}>
                        <View style={[styles.centerView, {width: Display.w1(80)}]}>
                          <ImageCache width={Display.w1(80)} height={Display.w1(80)}
                                      onErrorDefault={true} source={image}
                                      borderTopLeftRadius={5}
                                      borderTopRightRadius={5}/>
                        </View>
                        <View style={{width: Display.w1(10)}}/>
                        <View style={[styles.left, {width: Display.w1(140)}]}>
                          <View style={[styles.left]}>
                            <TextView style={[styles.fontDeepMid10, {
                              lineHeight: Display.w1(16),
                              height: Display.w1(30)
                            }]}>{titlename}</TextView>
                          </View>
                          <View style={[styles.line, styles.middle, {marginTop: 12}]}>
                            <TextView
                              style={{
                                fontSize: 12,
                                color: '#ea333f'
                              }}>￥{stringPrice}</TextView>
                            <TextView style={{
                              marginLeft: 15,
                              fontSize: 8,
                              color: '#a6a6a6'
                            }}>{total}人已购</TextView>
                          </View>
                          <View style={[styles.line, styles.middle, {marginTop: 12}]}>
                            <View style={[styles.line, styles.middle, {flex: 1}]}>
                              <TextView style={[styles.centerView, styles.fontWhite8, {
                                paddingLeft: 3,
                                paddingRight: 3,
                                borderRadius: 2,
                                backgroundColor: typeView == 0 ? "#2fb0fb" : "#ffca27"
                              }]}>{strProductType}</TextView>
                            </View>
                            <View
                              style={[styles.line, styles.middle, styles.right10, {width: Display.w1(20)}]}>
                              <Image
                                style={{width: Display.w1(20), height: Display.w1(21)}}
                                source={require("../img/card/shoppingcar.png")}/>
                            </View>
                          </View>
                        </View>
                      </View>
                    </View>
                    <View style={{
                      width: 0,
                      height: 0,
                      marginLeft: 15,
                      borderColor: 'transparent',
                      borderTopColor: '#ffffff',
                      borderLeftWidth: 10,
                      borderRightWidth: 10,
                      borderTopWidth: 5,
                    }}/>
                  </View>
                </TouchableOpacity>
              </View> : null
            }
          </View> : null
        }
        {
          this.state.mpShowMore ?
            <TouchableOpacity
              style={[styles.absolute,
                {
                  height: this.screenH,
                  width: this.screenW,
                  backgroundColor: "#40404070"
                }]}
              mOpacity={1}
              onPress={() => {
                this.setState({mpShowMore: false})
              }}
            >
              <View style={[styles.absolute, styles.bottom, {
                width: screenW,
                bottom: Display.w1(80),
                backgroundColor: 'transparent'
              }]}>
                <View style={[styles.centerView, styles.line, styles.container, styles.flex, {
                  width: screenW - Display.w1(30),
                  height: Display.w1(220),
                  marginLeft: Display.w1(15),
                  marginRight: Display.w1(15),
                  backgroundColor: 'transparent'
                }]}>
                  <Image style={[styles.absolute, {
                    resizeMode: "stretch",
                    width: screenW - Display.w1(30),
                    height: Display.w1(220)
                  }]}
                         source={dataList.clerkskinUrl ? api.toSource(dataList.clerkskinUrl) : require('../img/card/swmp.png')}/>
                  <View style={[styles.absolute, {width: Display.w1(295), height: Display.w1(163)}]}>
                    <View style={[styles.absolute, styles.line, {
                      width: Display.w1(295),
                      height: Display.w1(70)
                    }]}>
                      <TouchableOpacity onPress={this.openimage}>
                        <View style={[styles.editLine, {
                          width: Display.w1(60),
                          height: Display.w1(60),
                          borderRadius: Display.w1(10),
                          borderStyle: "solid",
                          borderWidth: 2,
                          borderColor: "#ffffff",
                          overflow: 'hidden'
                        }]}>
                          <Image style={{width: Display.w1(58), height: Display.w1(58)}}
                                 source={{uri: dataList.headimg}}/>
                        </View>
                      </TouchableOpacity>
                      <View style={[styles.absolute, styles.left, {
                        width: Display.w1(168),
                        height: Display.w1(70),
                        marginLeft: Display.w1(70)
                      }]}>
                        <TextView ellipsizeMode={"tail"} numberOfLines={1}
                                  style={[styles.fontWhite16, {width: Display.w1(168)}]}>{dataList.name}</TextView>
                        <TextView ellipsizeMode={"tail"} numberOfLines={1}
                                  style={[styles.fontWhite12, {
                                    width: Display.w1(168),
                                    marginTop: 2
                                  }]}>{dataList.position}</TextView>
                        <TextView
                          selectable={true}
                          style={[styles.fontWhite12, {marginTop: 2}]}>电话：{this.state.isShowWxPhone ? dataList.phone : '----------'}</TextView>
                      </View>
                      <View style={{
                        width: Display.w1(2),
                        height: Display.w1(50),
                        backgroundColor: "#ffffff",
                        marginTop: Display.w1(10),
                        marginLeft: Display.w1(170)
                      }}/>
                      <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {
                        this.onckshow(3)
                      })}>
                        <View style={[styles.centerView, {
                          width: Display.w1(50),
                          height: Display.w1(50),
                          marginLeft: Display.w1(10)
                        }]}>
                          <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                                 source={require('../img/card/phone.png')}/>
                        </View>
                      </TouchableOpacity>
                    </View>
                    <View style={[styles.absolute, {
                      width: Display.w1(295),
                      height: Display.w1(90),
                      marginTop: Display.w1(80)
                    }]}>
                      <TextView
                        selectable={true}
                        style={[styles.fontWhite12, styles.marginTop12]}>微信：{this.state.isShowWxPhone ? dataList.wx : '--------'}</TextView>
                      <TextView
                        selectable={true} numberOfLines={1}
                        style={[styles.fontWhite12, styles.marginTop12]}>公司：{ util.filter365Name(dataList.company)}</TextView>
                      <TextView
                        selectable={true} numberOfLines={2}
                        style={[styles.fontWhite12, styles.marginTop12]}>地址：{dataList.merchantAddr}</TextView>
                    </View>
                  </View>
                  {/*未认证图标*/}
                  {
                    this.state.dataList && this.state.dataList.merchantCertified == 0 ?
                      <View style={[styles.absolute, {right: Display.w1(16), top: Display.w1(96)}]}>
                        <Image style={{width: Display.w1(56), height: Display.w1(56)}}
                               source={require('../img/merchant/merchantNotPass_w.png')}/>
                      </View>
                      : null
                  }
                </View>
                {
                  this.state.isShowWxPhone ? this.state.dataList && this.state.dataList.userId && api.d.user && this.state.dataList.userId != api.d.user.id ?
                    <View style={[styles.line, {
                      width: screenW - Display.w1(30),
                      marginTop: Display.w1(20),
                      marginLeft: Display.w1(15),
                      marginRight: Display.w1(15),
                      height: Display.w1(35)
                    }]}>
                      {
                        this.state.follow ?
                          <TouchableOpacity style={[styles.centerView, styles.flex, {
                            width: screenW - Display.w1(50) / 2,
                            borderRadius: 3,
                            borderColor: global_mainColor.mainColor,
                            backgroundColor: global_mainColor.mainColor,
                            borderWidth: 1,
                            height: Display.w1(30)
                          }]}
                                            onPress={press.onPress(() => {
                                              this.onckshow(5)
                                            })}>
                            <TextView style={styles.fontWhite16}>已收藏</TextView>
                          </TouchableOpacity> :
                          <TouchableOpacity style={[styles.centerView, styles.flex, {
                            width: screenW - Display.w1(50) / 2,
                            borderRadius: 3, backgroundColor: global_mainColor.mainColor, height: Display.w1(30)
                          }]}
                                            onPress={press.onPress(() => {
                                              this.onckshow(5)
                                            })}>
                            <TextView style={styles.fontWhite16}>收藏</TextView>
                          </TouchableOpacity>

                      }
                      <View style={{width: 40}}></View>
                      <TouchableOpacity style={[styles.centerView, styles.flex, {
                        width: screenW - Display.w1(50) / 2,
                        borderRadius: 3,
                        backgroundColor: global_mainColor.mainColor,
                        height: Display.w1(30)
                      }]}
                                        onPress={press.onPress(() => {
                                          this.onckshow(6)
                                        })}>
                        <TextView style={styles.fontWhite16}>分享名片</TextView>
                      </TouchableOpacity>
                    </View> :
                    <View style={[styles.line, {
                      width: screenW - Display.w1(30),
                      marginTop: Display.w1(20),
                      marginLeft: Display.w1(15),
                      marginRight: Display.w1(15),
                      height: Display.w1(35)
                    }]}>
                      <TouchableOpacity style={[styles.centerView, styles.flex, {
                        width: screenW - Display.w1(50),
                        borderRadius: 3,
                        backgroundColor: global_mainColor.mainColor,
                        height: Display.w1(30)
                      }]}
                                        onPress={press.onPress(() => {
                                          this.onckshow(6)
                                        })}>
                        <TextView style={styles.fontWhite16}>分享名片</TextView>
                      </TouchableOpacity>
                    </View>
                    : null
                }

              </View>
            </TouchableOpacity> : null
        }


        {
          this.state.productisShow ?
            <TouchableOpacity style={[styles.absolute, {
              height: this.screenH,
              width: constant.WINDOW.width,
              backgroundColor: "#40404070"
            }]} activeOpacity={1} onPress={() => {
              if (this.animateView) {
                this.animateView.destory();
              }
            }}>
              <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                <AnimatedBottomView callback={() => {
                  this.setState({productisShow: false})
                }} ref={(animateView) => {
                  this.animateView = animateView;
                }} timeCount={400}>
                  <ClerkProductListPop callback={() => {
                    if (this.animateView) {
                      this.animateView.destory();
                    }
                  }} clerkData={this.state.dataList} sceneRouteName={routeName}></ClerkProductListPop>
                </AnimatedBottomView>
              </View>
            </TouchableOpacity> : null
        }


        {
          this.state.showLine ?
            <TouchableOpacity style={[styles.absolute, {
              height: this.screenH,
              width: constant.WINDOW.width,
              backgroundColor: "#40404070"
            }]} activeOpacity={1} onPress={() => {
              if (this.animateLineView) {
                this.animateLineView.destory();
              }
            }}>
              <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: Display.w1(10)}]}>
                <AnimatedBottomView callback={() => {
                  this.setState({showLine: false})
                }} ref={(animateView) => {
                  this.animateLineView = animateView;
                }} timeCount={400}>
                  <View
                    style={[{width: constant.WINDOW.width, backgroundColor: "#ffffff", borderRadius: Display.w1(12)}]}>
                    {
                      clerkValid ?
                        <TouchableOpacity onPress={this.editClerk}
                                          style={[styles.centerView, {height: Display.w1(50)}]}>
                          <TextView style={[styles.fontBlue16, {
                            paddingRight: 4,
                            paddingLeft: 4
                          }]}>编辑名片</TextView>
                        </TouchableOpacity> : null
                    }

                    <View style={{backgroundColor: "#eeeeee", height: 0.5}}/>
                    <TouchableOpacity onPress={this.deleteClerk}
                                      style={[styles.centerView, {height: Display.w1(50)}]}>
                      <TextView style={[styles.fontRed16, {
                        paddingRight: 4,
                        paddingLeft: 4
                      }]}>删除名片</TextView>
                    </TouchableOpacity>
                    <View style={{backgroundColor: "#eeeeee", height: Display.w1(10)}}/>
                    <TouchableOpacity onPress={this.showList}
                                      style={[styles.centerView, {height: Display.w1(50)}]}>
                      <TextView style={[styles.fontNomal16, {
                        paddingRight: 4,
                        paddingLeft: 4
                      }]}>取消</TextView>
                    </TouchableOpacity>
                  </View>
                </AnimatedBottomView>
              </View>
            </TouchableOpacity> : null
        }

        {
          this.state.shareShow && this.state.dataList ?
            <ShareModule
              titleString={this.clerkShareName}
              imgUrl={this.clerkImgUrl}
              headImg={this.state.dataList && this.state.dataList.headimg ? this.state.dataList.headimg : this.clerkImgUrl}
              isShow={this.state.shareShow}
              userId={this.state.dataList.userId}
              height={this.screenH}
              type={'clerk'}
              data={this.state.dataList}
              extraData={{
                id: this.state.dataList.id,
                extendId: this.blessingid,
                userCode: this.state.dataList.userCode,
                dataList: this.state.dataList,
                codeString: this.state.dataList.merchantCode ? this.state.dataList.merchantCode : null
              }}
              bottomArray={bottomArray}
              cancle={() => this.setState({shareShow: false})}/> : null
        }
        {
          this.state.dataList && api.d.user && this.state.dataList.userId == api.d.user.id && this.state.dataList.status && this.state.dataList.status != 2 && this.state.dataList.role != null && this.state.dataList.role != undefined && (this.state.dataList.role == 1 || this.state.dataList.role == 2) && this.state.dataList.merchantType !== '365' ?
            <View {...this._panResponder.panHandlers} ref={(ref) => this.refInvateBtn = ref}
                  style={[styles.absolute, styles.centerView, {
                    bottom: this.bottom,
                    right: Display.w1(15),
                    width: Display.w1(70),
                    height: Display.w1(70)
                  }]}>
              <ImageBackground source={require("../img/merchant/invateSalesMan.png")}
                               style={[styles.middle, {width: Display.w1(70), height: Display.w1(70)}]}>
                <TextView style={{fontSize: 8, color: '#fff', marginTop: Display.w1(37)}}>邀请合伙人</TextView>
              </ImageBackground>
            </View> : null
        }
        {
          this.state.dataList && api.d.wechatRouteStorage  && this.state.dataList.merchantCode && api.d.wechatRouteStorage[this.state.dataList.merchantCode+"businessCardDetail"]
          &&  api.d.wechatRouteStorage[this.state.dataList.merchantCode+"businessCardDetail"].userName?
              <PanResponderButton styles={{bottom:220}} onPress={()=>{
                let data = this.state.dataList;
                if(api.d.wechatRouteStorage && data && data.merchantCode && api.d.wechatRouteStorage[data.merchantCode+"businessCardDetail"]
                    &&  api.d.wechatRouteStorage[data.merchantCode+"businessCardDetail"].userName){
                  util.jumpWechatIndicate(api.d.wechatRouteStorage[data.merchantCode+"businessCardDetail"]);
                }
              }}>
                <JumpWechat data={this.state.dataList}/>
              </PanResponderButton>:null
        }
        {
          this.state.shareInvitation && this.state.dataList && this.state.dataList.merchantCode && merchantBg && this.state.dataList.role ?
            <TouchableOpacity
              style={[styles.absolute, {height: this.screenH, width: this.screenW, backgroundColor: "#40404070"}]}
              mOpacity={1} onPress={() => {
              this.setState({shareInvitation: false})
            }}>
              <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                <ShareInvitationStaff codeString={this.state.dataList.merchantCode} titleString={titleString}
                                      onPress={() => {
                                        this.setState({shareInvitation: false})
                                      }} imgUrl={merchantBg} role={this.state.dataList.role} type="merchant_clerk"
                                      id={this.state.dataList.merchantCode} userId={api.d.user.id}/>
              </View>
            </TouchableOpacity> : null
        }
        <PopOfLinkMan data={this.state.dataList} isShow={this.state.isShowLinkMan}/>
      </View>
    );
  }

  render() {
    return (
      <View onLayout={this._onLayout} ref={(ref) => {
        this.rootView = ref;
      }} style={[styles.container]}>
        <MultiView
          status={this.state.status}
          renderContentView={this.renderContentView}
          renderErrorView={() => {
            return <View
              style={[styles.container, styles.center, styles.middle, {backgroundColor: "rgba(102,102,102,0.2)"}]}><TextView>无法播放此视频</TextView></View>
          }}
          loadingHint=""/>
      </View>

    );
  }

}

export default MediaCard;
