"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from "react";
import {
  View,
  DeviceEventEmitter,
  TouchableOpacity,
  Image,
  Linking,
  Dimensions,
  ListView,
  Platform,
  PanResponder,
  NativeModules,
  ImageBackground,
  PermissionsAndroid,
  Alert,
} from "react-native";

import Toast from "react-native-root-toast";
import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import NavView from "../core/NavView";

import MultiView from "../component/multiview/index";
import TitleBar from "../component/TitleBar";
import ButtonSubmit from "../component/ButtonSubmit";
import ImageEditor from "../component/ImageEditor";

import ScrollView from "../component/scrollview/index";
import TextInput from "../component/textinput/index";
import Display from "../core/Display";
import ActivityMedia from "./ActivityMedia";
import TextView from "../component/TextView";

import util from "../core/util";
import { AudioRecorder, AudioUtils } from "react-native-audio";
import Sound from "react-native-sound";
import WordInput from "./WordInput";
import MediaEditorGroup from "./MediaEditorGroup";
import storage from "../core/storage";
import ImageCache from "../component/ImageCache";
import CardPop from "./edite/components/pop";
import { editByType, getPermissionByChangeStaffPosition } from "./edite/apis";
import { isAuthority } from "../pages/mainClerk/pages/detail/assets/utils";
import EditeMerchantInfo from "./edite/components/editeMerchantInfo";
import clerkListControl from "../pages/mainClerk/control/clerkListControl";

const screenW = Dimensions.get("window").width;

// 名片编辑
class MerchantClertEdit extends NavView {
  constructor(props) {
    super(props);

    this.data = [];
    let currentStyleTemplate = "business";
    let selectedBgId = null;
    let currentBgs = null;
    let isLoginUserCompany = false;
    let tagCodeBig = false;
    let currentBusinessConfig = null;
    if (
      this.props.navigation.state.params &&
      this.props.navigation.state.params.data
    ) {
      let data = this.props.navigation.state.params;
      this.data = data.data;
      currentStyleTemplate = data.styleType;
      selectedBgId = data.selectedBgId;
      currentBusinessConfig = data.currentBusinessConfig;
      currentBgs = data.currentBgs;
      isLoginUserCompany =
        api.d.user &&
        this.data &&
        api.d.user.merchantCode === this.data.merchantCode;

      let tempTagCodeBig =
        this.data.tagCodeBig && this.data.tagCodeBig.split(",");
      if (tempTagCodeBig) {
        tempTagCodeBig.map((item, index) => {
          if (item === "official") {
            tagCodeBig = true;
          }
        });
      }
    }
    this.sentiment = "";
    if (
      this.props.navigation.state.params &&
      this.props.navigation.state.params.sentiment
    ) {
      this.sentiment = this.props.navigation.state.params.sentiment;
      //console.warn(this.data);
    }
    if (
      this.data &&
      this.data.blessing &&
      this.sentiment == "" &&
      currentStyleTemplate == "video"
    ) {
      this.sentiment = this.data.blessing;
    }

    this.videoList = [];
    if (this.data && this.data.videoUrl) {
      this.videoList.push(this.data.videoUrl);
    }
    var detailPictureList = [];
    if (
      this.data &&
      this.data.albumUrlList &&
      this.data.albumUrlList.length > 0
    ) {
      detailPictureList = JSON.parse(this.data.albumUrlList);
    }

    this.state = {
      ismenu: 0,
      intro: "",
      label: "",
      status: "content",
      city: api.d.city,
      list: [],
      listBg: [],
      videoList: this.videoList, //视频url
      detailPictureList: detailPictureList.length > 0 ? detailPictureList : [], //图片utl
      stylelist: [],
      styleId: this.data ? this.data.styleId : "", //提交的模块id
      festivallist: [], //列表图
      fckbglist: [],
      bckbglist: [],
      vckbglist: [],
      bgmUrllist: [], //贺卡背景音乐
      imgUrllist: [], //贺卡背景图片
      boxUrllist: [], //贺卡背景框
      pendantlist: [], //贺卡背景

      signature: this.data ? this.data.signature : "", //商务个性签名
      videoDesc: this.data ? this.data.videoDesc : "", //视频描述
      indexnum: 0, //0 默认摸板 1... 已经选择商务摸板
      blessing: this.sentiment, //祝福语
      blessingid: "", //祝福语
      data: this.data ? this.data : [],
      id: this.data ? this.data.id : "",
      name: this.data ? this.data.name : "",
      company: this.data ? this.data.company : "",
      role: this.data ? this.data.position : "",
      phone: this.data ? this.data.phone : "",
      email: this.data ? this.data.email : "",
      addr: this.data ? this.data.addr : "",
      headimg: this.data ? this.data.headimg : "",
      wx: this.data ? this.data.wx : "",
      qq: this.data ? this.data.qq : "",

      //录音
      hasPermission: "", // 授权状态
      audioPath: AudioUtils.DownloadsDirectoryPath + "/test.aac", // 文件路径
      recording: false, // 是否录音
      pause: false, // 录音是否暂停
      stop: false, // 录音是否停止
      currentTime: 0, // 录音时长
      showMicrophone: false,
      audioIndex: -1,
      musicpath: this.data && this.data.voiceUrl ? this.data.voiceUrl : "", // 音乐路径
      ismusic: false,
      /**
       * @time: 2020/10/21
       * @author: 吴雨村
       */
      durationTime: 0, // 默认语音的长度
      currentStyleTemplate: currentStyleTemplate, // 当前选择的模版
      selectedBgId: selectedBgId,
      currentBgs: currentBgs, // 当前选择的类型ID
      isCardPop: false,
      popContent: "",
      isLoginUserCompany: isLoginUserCompany, // 是否是自己的企业
      positionEditable: 0,
      tagCodeBig: tagCodeBig, // 是否是公共事务
      /**
       * @time: 2022/1/10
       * @author: 吴雨村
       */
      currentBusinessConfig: currentBusinessConfig,
    };
    this.itemOnPress =
      (props.navigation.state.params || {}).itemOnPress || null;

    this.isEdit = false;
    this.listBgSize = 6;
    this.listOtherSize = 12;
    this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
    this.editheadimg = this.editheadimg.bind(this);
    this.merchantNameText = this.data.merchantName;
  }

  componentWillMount() {
    if (this.whoosh) {
      this.whoosh.stop();
      this.whoosh.release();
    }
    // get audio time
    if (
      this.props.navigation.state.params &&
      this.props.navigation.state.params.data
    ) {
      let currentData = this.props.navigation.state.params;
      if (currentData.data.voiceUrl) {
        this.sound = new Sound(currentData.data.voiceUrl, null, (err) => {
          this.setState({ durationTime: parseInt(this.sound.getDuration()) });
        });
        this.sound.stop();
        this.sound.release();
      }
      //获取职位是否可编辑
      this.apiGetPermissionByChangeStaffPosition();
    }
    this._panResponder = PanResponder.create({
      // 要求成为响应者：
      onStartShouldSetPanResponder: (evt, gestureState) => {
        return true;
      },
      onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
      onMoveShouldSetPanResponder: (evt, gestureState) => true,
      onMoveShouldSetPanResponderCapture: (evt, gestureState) => true,
      onPanResponderGrant: this.checkPermission,
      onPanResponderMove: (evt, gestureState) => {
        // 最近一次的移动距离为gestureState.move{X,Y}
        // 从成为响应者开始时的累计手势移动距离为gestureState.d{x,y}
      },
      nPanResponderTerminationRequest: (evt, gestureState) => true,
      onPanResponderRelease: this._panResponderRelease,
      onPanResponderTerminate: (evt, gestureState) => {
        this._panResponderRelease(evt, gestureState);
        // console.warn('onPanResponderTerminate');
        // 另一个组件已经成为了新的响应者，所以当前手势将被取消。
      },
      onShouldBlockNativeResponder: (evt, gestureState) => {
        // 返回一个布尔值，决定当前组件是否应该阻止原生组件成为JS响应者
        // 默认返回true。目前暂时只支持android。
        return true;
      },
    });

    // 请求授权录音
    AudioRecorder.requestAuthorization().then((isAuthor) => {
      // console.log('是否授权: ' + isAuthor)
      if (!isAuthor) {
        //return alert('请前往设置开启录音权限');
        return Alert.alert(
          "提示",
          "请前往设置开启录音权限",
          [
            {
              text: "取消",
              onPress: () => {},
            },
          ],
          {
            cancelable: true,
            onDismiss: () => {},
          }
        );
      }
      this.setState({ hasPermission: isAuthor });

      // 录音进展
      AudioRecorder.onProgress = (data) => {
        if (data) {
          this.setState({ currentTime: Math.floor(data.currentTime) });
        }
      };

      // 完成录音
      AudioRecorder.onFinished = (data) => {
        // data 返回需要上传到后台的录音数据
        this.startRecord = false;
        this.stopRecord = false;
        this.setState({ showMicrophone: false });
        if (data && !this.recorderCancel) {
          if (this.state.currentTime > 1) {
            var audioPlay = data.audioFileURL;
            if (Platform.OS == "android") {
              let index = data.audioFileURL.lastIndexOf("://");
              audioPlay = data.audioFileURL.substr(
                index + 3,
                data.audioFileURL.length
              );
            }
            this.setState({ musicpath: audioPlay });
            this.recorderCancel = false;
          } else {
            this.recorderCancel = true;
          }
        } else {
          this.recorderCancel = false;
        }
      };
    });
  }

  componentWillUnmount() {
    if (this.whoosh) {
      this.whoosh.stop();
      this.whoosh.release();
    }
    if (this.stopTimer) {
      clearTimeout(this.stopTimer);
    }
  }

  // 预览
  preLook = (param) => {
    this.selectNavAfterPro(param);
  };
  // 预览要跳去哪个界面
  /**
   * @param {} param : 需要添加是否是语言、公司名称等信息 blessingid：这个为啥要从后台来呢
   */
  selectNavAfterPro = (param) => {
    const {
      currentStyleTemplate,
      currentTime,
      isLoginUserCompany,
      blessingid,
      tagCodeBig,
    } = this.state;
    let data = Object.assign(
      { data: param },
      { merchantInfo: this.data },
      {
        isPreLook: true,
        blessingid: blessingid,
        isLoginUserCompany: isLoginUserCompany,
        currentTime: currentTime,
        tagCodeBig: tagCodeBig,
      }
    );
    if (currentStyleTemplate === "business") {
      this.openView("WorkCard", data);
    } else if (currentStyleTemplate === "festival") {
      this.openView("GreetingCard", data);
    } else if (currentStyleTemplate === "video") {
      this.openView("video", data);
    } else if (currentStyleTemplate == "placard") {
      //海报名片
      this.openView("placard", data);
    }
  };
  // 保存成功判断你想要跳去哪个名片详情
  selectNavAfterSave = async () => {
    const { currentStyleTemplate } = this.state;
    if (currentStyleTemplate === "business") {
      this.changeView("WorkCard", {
        id: this.state.id,
        merchantCode: this.state.data.merchantCode,
        userId: api.d.user.id,
      });
    } else if (currentStyleTemplate === "festival") {
      this.changeView("GreetingCard", {
        id: this.state.id,
        blessingid: this.state.blessingid,
        merchantCode: this.state.data.merchantCode,
        merchantInfo: this.data,
      });
    } else if (currentStyleTemplate === "video") {
      this.changeView("MediaCard", { id: this.state.id });
    } else if (currentStyleTemplate === "placard") {
      this.changeView("PosterCard", { id: this.state.id });
    } else {
      Toast.show("名片编辑成功！", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
      this.exitView();
    }
  };
  // 如果有录音 先提交录音
  submit = (type) => {
    const { currentStyleTemplate } = this.state;
    if (currentStyleTemplate === "business") {
      // 如果有录音 先提交录音
      if (
        this.state.musicpath &&
        this.state.musicpath.length > 0 &&
        this.state.musicpath.indexOf("http") == -1
      ) {
        //上传音乐
        var audioPlay = this.state.musicpath;
        if (Platform.OS == "ios") {
          let index = this.state.musicpath.lastIndexOf("://");
          audioPlay = this.state.musicpath.substr(
            index + 3,
            this.state.musicpath.length
          );
        }
        api.uploadFile(
          audioPlay,
          "merchant/audio",
          (status, resultCode, message, data) => {
            if (data && data.url) {
              this.setState({ musicpath: data.url });
              this.submitUp(type);
            } else {
              Toast.show("录音上传失败,请重新录音", {
                duration: Toast.durations.SHORT,
                position: Toast.positions.CENTER,
              });
              return;
            }
          },
          null
        );
      } else {
        this.submitUp(type);
      }
    } else if (currentStyleTemplate === "festival") {
      //贺卡祝福语
      if (this.state.blessing) {
        var paraming = {};
        paraming.clerkId = this.state.id;
        paraming.content = this.state.blessing;
        paraming.title = "名片留言";
        api.clerk_share_mine_add(
          paraming,
          (status, resultCode, message, data) => {
            if (data) {
              this.setState({ blessingid: data });
              this.submitUp(type);
              //保存本地数据,保存祝福语
              if (data && this.state.id) {
                storage.setItem(
                  "clerkBless" + this.state.id,
                  JSON.stringify(data),
                  (error) => {}
                );
              }
            }
          },
          null
        );
      } else {
        Toast.show("请输入祝福语", {
          duration: Toast.durations.SHORT,
          position: Toast.positions.CENTER,
        });
      }
    } else if (currentStyleTemplate === "video") {
      // 贺卡祝福语
      if (this.state.blessing) {
        var paraming = {};
        paraming.clerkId = this.state.id;
        paraming.content = this.state.blessing;
        paraming.title = "名片留言";
        api.clerk_share_mine_add(
          paraming,
          (status, resultCode, message, data) => {
            if (data) {
              this.setState({ blessingid: data });
              this.submitUp(type);
              // 保存本地数据,保存祝福语
              if (data && this.state.id) {
                storage.setItem(
                  "clerkBless" + this.state.id,
                  JSON.stringify(data),
                  (error) => {}
                );
              }
            }
          },
          null
        );
      } else {
        Toast.show("请输入私人订制", {
          duration: Toast.durations.SHORT,
          position: Toast.positions.CENTER,
        });
      }
    } else if (currentStyleTemplate === "placard") {
      // 贺卡祝福语
      if (this.state.blessing) {
        var paraming = {};
        paraming.clerkId = this.state.id;
        paraming.content = this.state.blessing;
        paraming.title = "名片留言";
        api.clerk_share_mine_add(
          paraming,
          (status, resultCode, message, data) => {
            if (data) {
              this.setState({ blessingid: data });
              this.submitUp(type);
              // 保存本地数据,保存祝福语
              if (data && this.state.id) {
                storage.setItem(
                  "clerkBless" + this.state.id,
                  JSON.stringify(data),
                  (error) => {}
                );
              }
            }
          },
          null
        );
      } else {
        this.submitUp(type);
        //暂不强制输入私人订制
        //Toast.show("请输入私人订制", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
      }
    } else {
      this.submitUp(type);
    }
  };
  verifyEmpty = () => {
    if (!this.data) {
      Toast.show("暂无企业信息", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
      return false;
    }
    if (this.state.name == "") {
      Toast.show("请填写名称", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
      return false;
    }
    if (this.state.phone == "") {
      Toast.show("请填写手机号码", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
      return false;
    } else if (!util.校验电话(this.state.phone)) {
      Toast.show("请输入正确手机号码！", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
      return false;
    }
    if (this.state.role == "") {
      Toast.show("请填写职位", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
      return false;
    }
    if (this.state.headimg == "" || this.state.headimg == null) {
      Toast.show("请上传头像", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
      return false;
    }
    return true;
  };
  getChangeMerchantText = (text) => {
    this.merchantNameText = text;
  };
  // 提交上传
  submitUp = async (type) => {
    try {
      if (this.data.merchantType === "365") {
        const { lng, lat, addr, province, city, district } =
          this.addressRef.getData();
        const currentAddr =
          addr || `${province || ""}${city || ""}${district || ""}`;
        await editByType({
          name: this.merchantNameText || "",
          addr: currentAddr,
          lng,
          lat,
          items: "name,location",
        });
        api.profile();
      }
      if (!this.verifyEmpty()) return;

      let param = {
        styleId:
          api.d.user && api.d.user.merchantType === "365"
            ? "card_365"
            : this.state.styleId, // 模板id
        merchantCode: this.data.merchantCode,
        name: this.state.name,
        company: this.data.merchantName,
        phone: this.state.phone,
        addr: this.data.addr,
        email: this.state.email,
        wx: this.state.wx,
        qq: this.state.qq,
        position: this.state.role,
        headimg: this.state.headimg,
        signature: this.state.signature || "", // 个性签名
      };

      /**
       * 2020/11/03 音屏只要之前是存在的就需要再上传一次哦
       */
      let currentData = this.props.navigation.state.params;
      // 音频url
      if (this.state.musicpath && this.state.musicpath.length > 0) {
        param.voiceUrl = this.state.musicpath;
      } else if (
        this.state.durationTime &&
        this.state.durationTime.length > 0
      ) {
        param.voiceUrl = (currentData.data && currentData.data.voiceUrl) || "";
      } else {
        param.voiceUrl = "";
      }

      // 模板类型 default=默认   business=商务  video=视频  festival=贺卡
      if (this.state.currentStyleTemplate === "business") {
        param.styleType = "business";
        param.styleId = this.state.selectedBgId;

        let isAuthName = isAuthority(
          this.state.selectedBgId,
          this.data.merchantType
        );
        if (isAuthName && type === "save") {
          this.setState({
            isCardPop: true,
            popContent: isAuthName,
          });
          return;
        }

        // 视频描述
        if (this.state.videoDesc) {
          param.videoDesc = this.state.videoDesc;
        } else {
          param.videoDesc = "";
        }

        // 名片背景url
        param.clerkskinUrl = this.state.currentBusinessConfig
          ? this.state.currentBusinessConfig.clerkSkin
          : this.state.currentBgs["clerkSkin"];
        param.bgskinUrl = this.state.currentBusinessConfig
          ? this.state.currentBusinessConfig.bgskinUrl
          : this.state.currentBgs["bgSkin"];
        param.layoutConfig = JSON.stringify(this.state.currentBusinessConfig);

        // 视频地址url
        if (this.state.videoList && this.state.videoList.length > 0) {
          try {
            param.videoUrl = this.state.videoList[0];
          } catch (e) {
            param.videoUrl = "";
          }
        } else {
          param.videoUrl = "";
        }

        // 相册url
        if (
          this.state.detailPictureList &&
          this.state.detailPictureList.length > 0
        ) {
          try {
            param.albumUrl = JSON.stringify(this.state.detailPictureList);
          } catch (e) {
            param.albumUrl = "";
          }
        } else {
          param.albumUrl = "";
        }
      } else if (this.state.currentStyleTemplate === "festival") {
        // festival=贺卡
        param.styleType = "festival";
        let currentBgs = this.state.currentBgs;
        let bgsParams = {
          pendantUrl: currentBgs.pendant, // 挂件url
          bgmUrl: currentBgs.bgmUrl, // 主题背景音乐
          boxUrl: currentBgs.boxUrl, // 主题框
          imgUrl: currentBgs.imgUrl, // 主题贺卡中间图片
          bgskinUrl: currentBgs.bgskin, // 名片背景url
          clerkskinUrl: currentBgs.clerkskin,
          blessing: this.state.blessing,
        };
        param = Object.assign({}, param, bgsParams);
      } else if (this.state.currentStyleTemplate === "video") {
        // video=视频
        param.styleType = "video";
        // 视频地址url
        if (this.state.videoList && this.state.videoList.length > 0) {
          param.videoUrl = this.state.videoList[0];
        } else {
          Toast.show("请上传视频", {
            duration: Toast.durations.SHORT,
            position: Toast.positions.BOTTOM,
          });
          return;
        }
        // 名片背景url
        if (this.state.vckbglist && this.state.vckbglist.length > 0) {
          try {
            param.clerkskinUrl = this.state.vckbglist[this.state.indexnum].url;
          } catch (e) {
            param.clerkskinUrl = "";
          }
        } else {
          param.clerkskinUrl = "";
        }
      } else if (this.state.currentStyleTemplate === "placard") {
        param.styleType = "placard";
        if (
          this.state.detailPictureList &&
          this.state.detailPictureList.length > 0
        ) {
          try {
            param.albumUrl = JSON.stringify(this.state.detailPictureList);
          } catch (e) {
            param.albumUrl = "";

            Toast.show("海报数据出错，请重新上传海报", {
              duration: Toast.durations.SHORT,
              position: Toast.positions.BOTTOM,
            });
            return;
          }
        } else {
          Toast.show("请上传海报", {
            duration: Toast.durations.SHORT,
            position: Toast.positions.BOTTOM,
          });
          return;
        }
      }
      this.setState({ status: "loading" });
      if (type === "save") {
        api.clerk_mine_info(param, this.submitSuccess, this.submitError);
      } else if (type === "pro") {
        this.setState({ status: "content" });
        this.preLook(param);
      }
    } catch (e) {
      Toast.show("数据异常，404", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
      console.warn(e);
    }
  };

  submitSuccess = () => {
    this.setState({ status: "content" });
    Toast.show("名片编辑成功！", {
      duration: Toast.durations.SHORT,
      position: Toast.positions.CENTER,
    });
    this.selectNavAfterSave();
    DeviceEventEmitter.emit("EnterPriseClerkDelete");
  };

  submitError = (status, resultCode, message, data) => {
    console.log(message);
    this.setState({ status: "content" });
    // Toast.show("名片编辑失败" + message, { duration: Toast.durations.SHORT, position: Toast.positions.CENTER })
    this.exitView();
    DeviceEventEmitter.emit("EnterPriseClerkDelete");
  };
  openMerchant = () => {
    if (
      this.data &&
      this.data.merchantCode &&
      this.data.merchantCode != "temporary"
    ) {
      //this.openView("GuideRealEstate", {code: this.data.merchantCode});
      util.touchRouterWechat(this.data.merchantCode, "home", {
        code: this.data.merchantCode,
      });
    }
  };

  checkPermission = async () => {
    if (Platform.OS == "android") {
      //判断是否获取了权限
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      ]);
      if (
        granted["android.permission.WRITE_EXTERNAL_STORAGE"] ===
          PermissionsAndroid.RESULTS.GRANTED &&
        granted["android.permission.READ_EXTERNAL_STORAGE"] ===
          PermissionsAndroid.RESULTS.GRANTED
      ) {
        if (
          granted["android.permission.RECORD_AUDIO"] !=
          PermissionsAndroid.RESULTS.GRANTED
        ) {
          util.AlertDialog(
            "权限被禁止",
            "请在-应用设置-权限-中，开启录音权限，否则无法使用该功能",
            () => {
              NativeModules.OpenSettings.openNetworkSettings((data) => {});
            },
            () => {
              ///this._handlePanResponderGrant();
            }
          );
        } else {
          this._handlePanResponderGrant();
        }
      } else {
        util.AlertDialog(
          "存储权限被禁止",
          "请在-应用设置-权限-中，开启存储权限，否则无法使用该功能",
          () => {
            NativeModules.OpenSettings.openNetworkSettings((data) => {});
          }
        );
      }
    } else {
      // 继续运行其它代码
      this._handlePanResponderGrant();
    }
  };
  ////录音开始
  _handlePanResponderGrant = (e: Object, gestureState: Object) => {
    // 开始手势操作。给用户一些视觉反馈，让他们知道发生了什么事情！
    if (this.whoosh) {
      this.whoosh.stop();
      this.whoosh.release();
    }

    if (!this.startRecord) {
      this.setState({
        showMicrophone: true,
        recording: true,
        pause: false,
        audioIndex: -1,
      });
      let timestamp = new Date().getTime();
      let audioPath =
        AudioUtils.DownloadsDirectoryPath + "/audio_" + timestamp + ".aac"; // 文件路径
      if (Platform.OS === "ios") {
        audioPath =
          AudioUtils.DocumentDirectoryPath + "/audio_" + timestamp + ".aac"; // 文件路径
      }
      this.prepareRecordingPath(audioPath);
      this.startRecord = true;
      try {
        AudioRecorder.startRecording();
      } catch (err) {
        console.log(err);
      }
    }
    // gestureState.{x,y} 现在会被设置为0
  };
  // 录音开始
  _panResponderRelease = (e: Object, gestureState: Object) => {
    // 用户放开了所有的触摸点，且此时视图已经成为了响应者。
    // 一般来说这意味着一个手势操作已经成功完成。
    if (gestureState.dy < -50) {
      // console.warn(gestureState.dy,'取消');
      this.recorderCancel = true;
      // return;
    }
    if (this.state.currentTime > 1) {
      if (this.startRecord && !this.stopRecord) {
        this.stopRecord = true;
        this.setState({ stop: true, recording: false, paused: false });
        this.setState({ showMicrophone: false });
        try {
          AudioRecorder.stopRecording();
        } catch (error) {
          console.error(error);
        }
      }
    } else {
      if (this.startRecord && !this.stopRecord) {
        this.recorderCancel = true;
        this.stopRecord = true;
        this.setState({ showMicrophone: false });
        if (this.stopTimer) {
          clearTimeout(this.stopTimer);
        }
        this.stopTimer = setTimeout(() => {
          try {
            AudioRecorder.stopRecording();
          } catch (error) {
            console.error(error);
          }
          this.setState({
            stop: true,
            recording: false,
            paused: false,
            showMicrophone: false,
          });
        }, 1000);
      }
    }
  };
  /**
   * AudioRecorder.prepareRecordingAtPath(path,option)
   * 录制路径
   * path 路径
   * option 参数
   */
  prepareRecordingPath = (path) => {
    const option = {
      SampleRate: 44100.0, //采样率
      Channels: 2, //通道
      AudioQuality: "High", //音质
      AudioEncoding: "aac", //音频编码
      OutputFormat: "mpeg_4", //输出格式
      MeteringEnabled: false, //是否计量
      MeasurementMode: false, //测量模式
      AudioEncodingBitRate: 32000, //音频编码比特率
      IncludeBase64: true, //是否是base64格式
      AudioSource: 0, //音频源
    };
    if (path) {
      AudioRecorder.prepareRecordingAtPath(path, option);
    }
  };
  //重新录音
  againSound = () => {
    if (this.whoosh) {
      this.whoosh.stop();
      this.whoosh.release();
    }
    this.setState({ musicpath: "" });
  };

  //录音播放
  playSound(url) {
    if (this.whoosh) {
      this.whoosh.stop();
      this.whoosh.release();
    }
    if (url) {
      let audioPlay = url;

      this.setState({ musicpath: audioPlay });
      this.whoosh = new Sound(audioPlay, "", (err) => {
        if (err) {
          return console.log(err);
        }
        this.whoosh.play((success) => {
          this.whoosh.release();
          this.whoosh.stop();
        });
      });
      this._play();
    } else {
      Toast.show("播放语音失败", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
    }
  }

  // 播放
  _play = () => {
    this.whoosh.play();
    this.time = setInterval(() => {
      this.whoosh.getCurrentTime((seconds) => {
        seconds = Math.ceil(seconds);
      });
    }, 1000);
  };

  getmyDate() {
    var date = new Date();

    var year = date.getFullYear().toString();
    var month = (date.getMonth() + 1).toString();
    var day = date.getDate().toString();
    var hour = date.getHours().toString();
    var minute = date.getMinutes().toString();

    return year + "年" + month + "月" + day + "日" + " " + hour + ":" + minute;
  }

  // 图片关联
  check = (src) => {
    var des = [];
    for (var i = 0; i < src.length; i++) {
      if (src[i]) {
        des.push(src[i]);
      }
      if (des && des.length >= 9) {
        break;
      }
    }
    return des;
  };

  // 图片关联
  editSave = (key, data, index) => {
    var src = this.src;
    if (index == 0) {
      src = this.srcBg;
    } else if (index == 1) {
      src = this.srcEnv;
    } else if (index == 2) {
      src = this.srcOther;
    }

    if (key == -1) {
      src.push(data);
    } else {
      src[key] = data;
    }

    if (index == 0) {
      this.isEdit = true;
      this.setState({ detailPictureList: this.check(src) });
    }
  };

  editheadimg(key, data) {
    var s = {};
    s[key] = data;
    this.setState(s);
    console.warn("图片：", data);
  }

  getListViewSource = (list, length, index) => {
    var list = list;
    let src = [];
    var ll = [];
    for (var i = 0; i < list.length; i++) {
      var url = list[i].trim();
      if (url.length > 0) {
        var uri = api.toUrl(url);
        src.push(url);
        ll.push({ index: ll.length, url: list[i], source: { uri: uri } });
      }
      if (ll.length >= length) {
        break;
      }
    }
    if (list.length < length) {
      ll.push({ index: -1, uri: null, source: null });
    }
    if (index == 0) {
      this.srcBg = src;
    } else if (index == 1) {
      this.srcEnv = src;
    } else if (index == 2) {
      this.srcOther = src;
    }

    let lls = this.ds.cloneWithRows(ll);
    return lls;
  };

  //选择背景类型
  selectItem = (item, row) => {
    if (!this.itemOnPress) {
      //如果是商务状态
      if (this.state.ismenu == 0) {
        if (this.state.bckbglist && this.state.bckbglist.length > 0) {
          var ilist = this.state.bckbglist;
          for (var i = 0; i < this.state.bckbglist.length; i++) {
            if (item.id == this.state.bckbglist[i].id) {
              ilist[i].isshow = true;
            } else {
              ilist[i].isshow = false;
            }
          }
          //清空录音路径
          //var path=this.state.musicpath;
          this.setState({ bckbglist: ilist, indexnum: row });
        }
      } else if (this.state.ismenu == 1) {
        //如果是贺卡状态
        if (this.state.imgUrllist && this.state.imgUrllist.length > 0) {
          var ilist = this.state.imgUrllist;
          for (var i = 0; i < this.state.imgUrllist.length; i++) {
            if (item.id == this.state.imgUrllist[i].id) {
              ilist[i].isshow = true;
            } else {
              ilist[i].isshow = false;
            }
          }
          this.setState({ imgUrllist: ilist, indexnum: row });
        }
      } else if (this.state.ismenu == 2) {
        //如果是视频状态
        this.setState({ indexnum: 0 });
      }
    }
  };
  // 拨打电话
  callPhone = (phone) => {
    if (phone) {
      Linking.canOpenURL("tel:" + phone)
        .then((supported) => {
          if (supported) {
            return Linking.openURL("tel:" + phone);
          }
        })
        .catch((err) => {});
    }
  };
  sectionTitleView = (e) => {
    return (
      <TextView
        style={{
          fontSize: 16,
          color: "#37424D",
          fontWeight: "bold",
          padding: Display.w1(12),
        }}
      >
        {e}
      </TextView>
    );
  };
  subFontView = (e) => {
    return (
      <TextView style={{ fontSize: 14, color: "#808080" }}>（{e}）</TextView>
    );
  };
  renderContentView = () => {
    let mName = "我的名字";
    if (this.state.name && this.state.name != "") {
      mName = this.state.name;
    }
    var role = "职位";
    if (this.state.role && this.state.role != "") {
      role = this.state.role;
    }

    var phone = "电话";
    if (this.state.phone && this.state.phone != "") {
      phone = this.state.phone;
    }

    var headimg = require("../img/sharePageBg.jpg");
    if (this.state.headimg && this.state.headimg != "") {
      headimg = api.toSource(this.state.headimg);
    }

    var viewimaelist = [];
    let templateByCurrentType = null;
    var bgLls = this.getListViewSource(this.state.detailPictureList, 6, 0);
    // 不同类别不同的列表内容
    // 0 商务 1 贺卡 2 视频
    if (this.state.currentStyleTemplate === "business") {
      templateByCurrentType = (
        <View>
          <View style={{ backgroundColor: "#eeeeee", height: 10 }} />
          <View>
            <View
              style={[
                styles.container,
                {
                  marginLeft: Display.w1(15),
                  marginRight: Display.w1(15),
                  marginBottom: Display.w1(15),
                },
              ]}
            >
              <TextView
                style={[
                  styles.marginTop16,
                  styles.fontSize16,
                  { color: "#37424d" },
                ]}
              >
                语音介绍
              </TextView>
              <View style={[styles.line, styles.middle, styles.marginTop10]}>
                <View style={[styles.line]}>
                  <ImageCache
                    width={Display.w1(56)}
                    height={Display.w1(56)}
                    source={headimg}
                  />
                </View>
                {this.state.musicpath == "" ? (
                  <View
                    style={[
                      styles.line,
                      styles.centerView,
                      {
                        width: Display.w1(180),
                        height: Display.w1(44),
                        marginLeft: Display.w1(10),
                        borderRadius: 4,
                        backgroundColor: "#eeeeee",
                      },
                    ]}
                    {...this._panResponder.panHandlers}
                  >
                    <Image
                      source={require("../img/card/sound.png")}
                      style={{
                        width: Display.w1(18),
                        height: Display.w1(18),
                        tintColor: "#808080",
                      }}
                    ></Image>
                    <TextView
                      style={[
                        styles.fontBlue12,
                        { marginLeft: 15, color: "#808080" },
                      ]}
                    >
                      按住说话
                    </TextView>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.line,
                      styles.middle,
                      {
                        width: Display.w1(160),
                        height: Display.w1(44),
                      },
                    ]}
                  >
                    <TouchableOpacity
                      onPress={press.onPress(() => {
                        this.playSound(this.state.musicpath);
                      })}
                      style={[
                        styles.middle,
                        { width: Display.w1(160), height: Display.w1(44) },
                      ]}
                    >
                      <View
                        style={[
                          styles.middle,
                          {
                            width: Display.w1(160),
                            height: Display.w1(44),
                            marginLeft: Display.w1(10),
                            backgroundColor: "transparent",
                          },
                        ]}
                      >
                        <Image
                          source={require("../img/card/musibg.png")}
                          style={[
                            styles.absolute,
                            {
                              resizeMode: "stretch",
                              width: Display.w1(140),
                              height: Display.w1(44),
                            },
                          ]}
                        ></Image>
                        <View
                          style={[
                            styles.line,
                            styles.middle,
                            styles.absolute,
                            {
                              width: Display.w1(120),
                              height: Display.w1(44),
                            },
                          ]}
                        >
                          <Image
                            source={require("../img/card/musimage.png")}
                            style={[
                              styles.middle,
                              {
                                width: Display.w1(23),
                                height: Display.w1(29),
                                marginLeft: Display.w1(10),
                              },
                            ]}
                          />
                          <TextView
                            style={[
                              styles.fontWhite12,
                              styles.middle,
                              {
                                width: Display.w1(60),
                                marginLeft: 10,
                              },
                            ]}
                          >
                            {(this.state.durationTime ||
                              this.state.currentTime) + "''"}
                          </TextView>
                        </View>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
                {this.state.musicpath == "" ? null : (
                  <TouchableOpacity
                    onPress={press.onPress(() => {
                      this.againSound();
                    })}
                  >
                    <TextView
                      style={[
                        styles.fontBlue12,
                        styles.middle,
                        {
                          width: Display.w1(60),
                          height: Display.w1(44),
                          marginLeft: Display.w1(10),
                          marginTop: Display.w1(40),
                        },
                      ]}
                    >
                      重新录音
                    </TextView>
                  </TouchableOpacity>
                )}
              </View>
            </View>
            <View
              style={[
                styles.container,
                {
                  marginLeft: Display.w1(15),
                  marginRight: Display.w1(15),
                  marginBottom: Display.w1(15),
                },
              ]}
            >
              <View style={{ backgroundColor: "#eeeeee", height: 0.5 }} />
              <TextView
                style={[
                  styles.marginTop16,
                  styles.fontSize16,
                  { color: "#37424d" },
                ]}
              >
                个性签名
              </TextView>
              <View style={[styles.container, styles.marginTop10]}>
                <WordInput
                  style={{
                    fontSize: Display.w1(12),
                    color: "#a0a0a0",
                    lineHeight: 18,
                    padding: Display.w1(10),
                  }}
                  ref={(WordLimitTextArea) => {
                    this.Wordsignature = WordLimitTextArea;
                  }}
                  borderWidth={0}
                  maxLength={40}
                  placeholderString={"请输入个性签名..."}
                  value={this.state.signature}
                  contentSrc={this.state.signature}
                  onPressChangeText={(text) => {
                    this.state.signature = text;
                  }}
                />
              </View>
            </View>
            <View style={{ backgroundColor: "#eeeeee", height: 10 }} />
            <View
              style={[
                { marginLeft: Display.w1(15), marginRight: Display.w1(15) },
              ]}
            >
              <TextView
                style={[
                  styles.marginTop16,
                  styles.fontSize16,
                  { color: "#37424d" },
                ]}
              >
                视频介绍
              </TextView>
              <TextView style={[styles.fontLight12, styles.marginTop8]}>
                视频长度不能小于5秒或者大于5分钟
              </TextView>
              <View style={[styles.centerView, { width: 100, height: 120 }]}>
                <ActivityMedia
                  width={100}
                  height={100}
                  parentWidth={1000}
                  video={true}
                  borderRadius={8}
                  borderColor={global_mainColor.mainColor}
                  dataVideo={this.state.videoList}
                  onSaveVideo={(arr) => {
                    this.setState({ videoList: arr });
                  }}
                  onSave={(arr) => {
                    this.setState({ videoList: arr });
                  }}
                  upload={api.uploadFile}
                  uploads={api.uploadFiles}
                  uptime={1000 * 60 * 5}
                  uploadPath="merchant/event"
                />
              </View>
              <View style={[styles.container, { marginTop: Display.w1(10) }]}>
                <WordInput
                  style={{
                    fontSize: Display.w1(12),
                    color: "#a0a0a0",
                    lineHeight: 18,
                    padding: Display.w1(10),
                  }}
                  ref={(WordLimitTextArea) => {
                    this.WordLimitTextArea = WordLimitTextArea;
                  }}
                  borderWidth={0}
                  maxLength={140}
                  placeholderString={"视频介绍..."}
                  value={this.state.videoDesc}
                  contentSrc={this.state.videoDesc}
                  showImageAdd={false}
                  onPressChangeText={(text) => {
                    this.state.videoDesc = text;
                  }}
                />
              </View>
            </View>
            <View
              style={[
                styles.container,
                {
                  marginTop: Display.w1(10),
                  marginLeft: Display.w1(15),
                  marginRight: Display.w1(15),
                  marginBottom: Display.w1(15),
                },
              ]}
            >
              <TextView style={[styles.fontSize16, { color: "#37424d" }]}>
                图片相册
              </TextView>
              <TextView style={[styles.fontLight12, styles.marginTop8]}>
                图片尺寸不能大于5M，最多仅能上传6张（图片规范）
              </TextView>
              <View
                style={[
                  styles.line,
                  styles.middle,
                  styles.center,
                  styles.marginTop8,
                ]}
              >
                <MediaEditorGroup
                  mediaType={"image"}
                  borderRadius={8}
                  data={this.state.detailPictureList}
                  size={6}
                  onSave={(arr) => {
                    this.setState({ detailPictureList: arr });
                  }}
                  upload={api.uploadFile}
                  uploads={api.uploadFiles}
                  uploadPath="merchant/event"
                />
              </View>
            </View>
            {/* <RelatedMerchantModule /> */}
          </View>
        </View>
      );
    } else if (this.state.currentStyleTemplate === "festival") {
      templateByCurrentType = (
        <View>
          <View style={{ backgroundColor: "#eeeeee", height: 10 }} />
          <View
            style={[
              styles.container,
              {
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                marginBottom: Display.w1(15),
              },
            ]}
          >
            <TextView
              style={[
                styles.marginTop16,
                styles.fontSize16,
                { color: "#37424d" },
              ]}
            >
              贺卡祝福
            </TextView>
            <View style={[styles.container, styles.marginTop10]}>
              <WordInput
                style={{
                  fontSize: Display.w1(12),
                  color: "#a0a0a0",
                  lineHeight: 18,
                  padding: Display.w1(10),
                }}
                ref={(WordLimitTextArea) => {
                  this.WordLimitTextArea = WordLimitTextArea;
                }}
                maxLength={30}
                placeholderString={
                  "愿节日的喜悦，伴随您度过美好的时光。祝您节日快乐！"
                }
                value={this.state.blessing}
                contentSrc={this.state.blessing}
                onPressChangeText={(text) => {
                  this.state.blessing = text;
                }}
              />
            </View>
          </View>
          <View
            style={[
              styles.container,
              {
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                marginBottom: Display.w1(15),
              },
            ]}
          >
            <TextView
              style={[
                styles.marginTop16,
                styles.fontSize16,
                { color: "#37424d" },
              ]}
            >
              个性签名
            </TextView>
            <View style={[styles.container, styles.marginTop10]}>
              <WordInput
                style={{
                  fontSize: Display.w1(12),
                  color: "#a0a0a0",
                  lineHeight: 18,
                  padding: Display.w1(10),
                }}
                ref={(WordLimitTextArea) => {
                  this.WordLimitTextArea = WordLimitTextArea;
                }}
                maxLength={24}
                placeholderString={"请输入个性签名..."}
                value={this.state.signature}
                contentSrc={this.state.signature}
                onPressChangeText={(text) => {
                  this.state.signature = text;
                }}
              />
            </View>
          </View>
        </View>
      );
    } else if (this.state.currentStyleTemplate === "video") {
      templateByCurrentType = (
        <View>
          <View
            style={[
              styles.centerView,
              { width: screenW, backgroundColor: "#ffffff", padding: 15 },
            ]}
          >
            <ImageBackground
              style={[
                styles.centerView,
                { width: screenW - 30, height: Display.w1(120) },
              ]}
              source={require("../img/card/videobg.png")}
            >
              <View
                style={[
                  styles.centerView,
                  { width: Display.w1(100), height: Display.w1(120) },
                ]}
              >
                <ActivityMedia
                  width={Display.w1(90)}
                  height={Display.w1(90)}
                  parentWidth={1000}
                  video={true}
                  borderRadius={8}
                  borderColor={global_mainColor.mainColor}
                  dataVideo={this.state.videoList}
                  onSaveVideo={(arr) => {
                    this.setState({ videoList: arr });
                  }}
                  onSave={(arr) => {
                    this.setState({ videoList: arr });
                  }}
                  //durationLimit={60}
                  uptime={1000 * 60 * 5}
                  upload={api.uploadFile}
                  uploads={api.uploadFiles}
                  uploadPath="merchant/event"
                />
              </View>
            </ImageBackground>
            <TextView style={[styles.fontLight12, styles.marginTop8]}>
              视频长度不能小于5秒或者大于5分钟
            </TextView>
          </View>
          <View style={{ backgroundColor: "#eeeeee", height: 10 }} />
          <View
            style={[
              styles.container,
              {
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                marginBottom: Display.w1(15),
              },
            ]}
          >
            <TextView
              style={[
                styles.marginTop16,
                styles.fontSize16,
                { color: "#37424d" },
              ]}
            >
              私人订制
            </TextView>
            <View style={[styles.container, styles.marginTop10]}>
              <WordInput
                style={{
                  fontSize: Display.w1(12),
                  color: "#a0a0a0",
                  lineHeight: 18,
                  padding: Display.w1(10),
                }}
                ref={(WordLimitTextArea) => {
                  this.WordLimitTextArea = WordLimitTextArea;
                }}
                maxLength={40}
                placeholderString={
                  "愿节日的喜悦，伴随您度过美好的时光。祝您节日快乐！"
                }
                value={this.state.blessing}
                contentSrc={this.sentiment}
                onPressChangeText={(text) => {
                  this.state.blessing = text;
                }}
              />
            </View>
          </View>
          <View style={{ backgroundColor: "#eeeeee", height: 10 }} />
          {this.state.videoList.length == 0 ? (
            <View style={{ marginLeft: Display.w1(15) }}>
              <TextView style={[styles.fontLight12, styles.marginTop8]}>
                视频名片预览图
              </TextView>
              <Image
                source={require("../img/card/simulation.png")}
                style={{
                  width: Display.w1(105),
                  height: Display.w1(230),
                  resizeMode: "stretch",
                  marginTop: Display.w1(10),
                }}
              />
            </View>
          ) : null}
        </View>
      );
    } else if (this.state.currentStyleTemplate === "placard") {
      templateByCurrentType = (
        <View style={[{ width: screenW, backgroundColor: "#ffffff" }]}>
          <View
            style={[
              styles.container,
              {
                marginTop: Display.w1(10),
                marginBottom: Display.w1(15),
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
              },
            ]}
          >
            <View
              style={[
                styles.line,
                styles.middle,
                styles.center,
                styles.marginTop8,
              ]}
            >
              <MediaEditorGroup
                mediaType={"image"}
                borderRadius={8}
                data={this.state.detailPictureList}
                size={6}
                onSave={(arr) => {
                  this.setState({ detailPictureList: arr });
                }}
                upload={api.uploadFile}
                uploads={api.uploadFiles}
                uploadPath="merchant/clerk"
              />
            </View>
            <View
              style={{
                marginTop: Display.w1(10),
                marginBottom: Display.w1(15),
              }}
            >
              <TextView style={[styles.fontLight12, styles.marginTop8]}>
                图片尺寸不能大于5M，最多仅能上传6张（图片规范）
              </TextView>
            </View>
          </View>
          <View style={{ backgroundColor: "#eeeeee", height: 10 }} />
          <View
            style={[
              styles.container,
              {
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                marginBottom: Display.w1(15),
              },
            ]}
          >
            <TextView
              style={[
                styles.marginTop16,
                styles.fontSize16,
                { color: "#37424d" },
              ]}
            >
              私人订制
            </TextView>
            <View style={[styles.container, styles.marginTop10]}>
              <WordInput
                style={{
                  fontSize: Display.w1(12),
                  color: "#a0a0a0",
                  lineHeight: 18,
                  padding: Display.w1(10),
                }}
                ref={(WordLimitTextArea) => {
                  this.WordLimitTextArea = WordLimitTextArea;
                }}
                maxLength={30}
                placeholderString={
                  "愿节日的喜悦，伴随您度过美好的时光。祝您节日快乐！"
                }
                value={this.state.signature}
                contentSrc={this.state.signature}
                onPressChangeText={(text) => {
                  this.state.signature = text;
                }}
              />
            </View>
          </View>
        </View>
      );
    }
    return (
      <View style={styles.container}>
        <ScrollView
          style={[styles.container]}
          scrollEnabled={!this.state.showMicrophone}
          scrollIndicatorInsets={{ right: 1 }}
          showsVerticalScrollIndicator={false}
        >
          {this.sectionTitleView("基础信息")}
          <EditeMerchantInfo
            data={this.data}
            addressRef={(ref) => (this.addressRef = ref)}
            getChangeMerchantText={this.getChangeMerchantText}
          />
          <View
            style={{ marginLeft: Display.w1(15), marginRight: Display.w1(36) }}
          >
            <View
              style={[styles.middle, styles.line, { height: Display.w1(48) }]}
            >
              <TextView style={{ fontSize: 14, color: "#37424D" }}>
                头像
              </TextView>
              <View style={[styles.line, { marginLeft: Display.w1(60) }]}>
                <ImageEditor
                  width={36}
                  height={36}
                  showAdd={true}
                  showDelete={false}
                  source={api.toSource(this.state.headimg)}
                  data="headimg"
                  onSave={this.editheadimg}
                  upload={api.uploadFile}
                  miniSize={10 * 1024}
                  miniWidth={300}
                  uploadPath="merchant/clert"
                  imageWidth={Display.w(300)}
                  imageHeight={Display.w(300)}
                />
              </View>
              {this.subFontView("可替换")}
            </View>
            <View
              style={{
                backgroundColor: "#eeeeee",
                height: 0.5,
                width: screenW - 30,
              }}
            />
            <View
              style={[styles.middle, styles.line, { height: Display.w1(48) }]}
            >
              <TextView style={{ fontSize: Display.w1(14), color: "#37424d" }}>
                姓名
              </TextView>
              <View style={styles.flex} />
              <TextInput
                placeholder="请输入姓名"
                placeholderTextColor={"#a0a0a0"}
                value={this.state.name}
                maxLength={20}
                onChangeText={(text) => {
                  this.setState({ name: text });
                }}
                style={[
                  {
                    textAlign: "left",
                    width: Display.w1(240),
                    fontSize: 14,
                    color: "#37424d",
                  },
                ]}
              />
            </View>
            <View
              style={{
                backgroundColor: "#eeeeee",
                height: 0.5,
                width: screenW - 30,
              }}
            />
            <View
              style={[styles.middle, styles.line, { height: Display.w1(48) }]}
            >
              <TextView style={{ fontSize: Display.w1(14), color: "#37424d" }}>
                职位
              </TextView>
              <View style={styles.flex} />
              <TextInput
                placeholder="请输入您的职位"
                placeholderTextColor={"#a0a0a0"}
                editable={
                  !!this.state.isLoginUserCompany ||
                  (this.state.positionEditable != null &&
                  this.state.positionEditable != undefined &&
                  this.state.positionEditable == 1
                    ? true
                    : false)
                }
                value={this.state.role}
                maxLength={20}
                onChangeText={(text) => {
                  this.setState({ role: text });
                }}
                style={[
                  {
                    textAlign: "left",
                    width: Display.w1(240),
                    fontSize: 14,
                    color: "#37424d",
                  },
                ]}
              />
            </View>
            <View
              style={{
                backgroundColor: "#eeeeee",
                height: 0.5,
                width: screenW - 30,
              }}
            />
            <View
              style={[styles.middle, styles.line, { height: Display.w1(48) }]}
            >
              <TextView style={{ fontSize: Display.w1(14), color: "#37424d" }}>
                手机号码
              </TextView>
              <View style={styles.flex} />
              <TextInput
                placeholder="请输入手机号"
                value={this.state.phone}
                placeholderTextColor={"#a0a0a0"}
                keyboardType="numeric"
                maxLength={11}
                onChangeText={(text) => {
                  this.setState({ phone: text });
                }}
                style={[
                  {
                    textAlign: "left",
                    width: Display.w1(240),
                    fontSize: 14,
                    color: "#37424d",
                  },
                ]}
              />
            </View>
            <View
              style={{
                backgroundColor: "#eeeeee",
                height: 0.5,
                width: screenW - 30,
              }}
            />

            <View
              style={[styles.middle, styles.line, { height: Display.w1(48) }]}
            >
              <TextView style={{ fontSize: Display.w1(14), color: "#37424d" }}>
                微信
              </TextView>
              <View style={styles.flex} />
              <TextInput
                placeholder="选填 请输入微信号"
                value={this.state.wx}
                placeholderTextColor={"#a0a0a0"}
                maxLength={20}
                onChangeText={(text) => {
                  this.setState({ wx: text });
                }}
                style={[
                  {
                    textAlign: "left",
                    width: Display.w1(240),
                    fontSize: 14,
                    color: "#37424d",
                  },
                ]}
              />
            </View>
          </View>
          <View>{templateByCurrentType}</View>
        </ScrollView>
        {this.state.currentStyleTemplate === "video" ||
        this.state.currentStyleTemplate === "placard" ? (
          <View
            style={[
              styles.line,
              styles.justifyAround,
              styles.middle,
              { height: Display.w1(70) },
            ]}
          >
            <ButtonSubmit
              borderColor={global_mainColor.mainColor}
              textColor={"#ffffff"}
              borderWidth={1}
              type={"supLarge"}
              height={Display.w1(40)}
              borderRadius={20}
              backgroundColor={global_mainColor.mainColor}
              onPress={() => this.submit("save")}
              label={"保存并预览"}
            />
          </View>
        ) : (
          <View
            style={[
              styles.line,
              styles.justifyAround,
              styles.middle,
              { height: Display.w1(70) },
            ]}
          >
            <ButtonSubmit
              borderColor={global_mainColor.mainColor}
              textColor={"#ffffff"}
              borderWidth={1}
              type={"large"}
              height={Display.w1(40)}
              borderRadius={20}
              backgroundColor={global_mainColor.mainColor}
              onPress={() => this.submit("save")}
              label={"保存"}
            />
            <ButtonSubmit
              borderColor={"#5ABDFF"}
              textColor={"#ffffff"}
              borderWidth={1}
              type={"small"}
              height={Display.w1(40)}
              borderRadius={20}
              backgroundColor={"#5ABDFF"}
              onPress={() => this.submit("pro")}
              label={"预览"}
            />
          </View>
        )}
        {this.state.showMicrophone ? (
          <View
            style={[
              styles.absolute,
              styles.centerView,
              {
                marginLeft: screenW / 2 - Display.w1(180) / 2,
                marginTop: Display.w1(150),
                width: Display.w1(180),
                height: Display.w1(180),
                borderRadius: 5,
                backgroundColor: "#323232",
              },
            ]}
          >
            <View style={styles.line}>
              <View style={{ marginTop: 10 }}>
                <Image
                  source={require("../img/huanxinIM/VoiceBroadcast04.gif")}
                  style={{ width: Display.w1(40), height: Display.w1(50) }}
                />
              </View>
            </View>
          </View>
        ) : null}
      </View>
    );
  };
  render = () => {
    const { currentStyleTemplate, tagCodeBig } = this.state;
    const titleName =
      currentStyleTemplate === "business"
        ? "商务名片编辑"
        : currentStyleTemplate === "festival"
        ? "贺卡名片编辑"
        : currentStyleTemplate === "placard"
        ? "海报名片编辑"
        : "视频名片编辑";

    return (
      <View style={[styles.container]}>
        <TitleBar leftView={this.getBackView()} titleView={titleName} />
        <MultiView
          status={this.state.status}
          renderContentView={this.renderContentView}
        />
        <CardPop
          isOfficial={tagCodeBig}
          handleUpdate={this.navUpdate}
          isMine={this.state.isLoginUserCompany}
          content={this.state.popContent}
          isShow={this.state.isCardPop}
          onClick={() => {
            this.setState({ isCardPop: false });
          }}
        />
      </View>
    );
  };
  // apis
  apiGetPermissionByChangeStaffPosition = () => {
    let params = {};
    params.merchantCode = this.data ? this.data.merchantCode : "";
    getPermissionByChangeStaffPosition(
      params,
      (status, resultCode, message, data) => {
        if (data && data.length > 0) {
          for (let i = 0; i < data.length; i++) {
            let item = data[i];
            if (item.code && item.code == "clerk.position.edit") {
              this.setState({ positionEditable: item.value });
              break;
            }
          }
        }
      }
    );
  };
  // router
  navUpdate = () => {
    util.merchantUpgradePage();
  };
}

export default MerchantClertEdit;
