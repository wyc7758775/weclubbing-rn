import React from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  TouchableOpacity,
  DeviceEventEmitter,
} from "react-native";

import Toast from "react-native-root-toast";

import NavView from "../../core/NavView";
import TitleBar from "../../component/TitleBar";
import MultiView from "../../component/multiview/index";
import TextView from "../../component/TextView";
import MerchantClertImageItem from "../MerchantClertImageItem";

import api from "../../core/api";
import Display from "../../core/Display";
import comStyles from "../../core/styles";
import constant from "../../core/constant";
import { CLERK_TYPE } from "../../pages/mainClerk/assets/contants";
import CheckinConstant from "../../merchantCheckin/CheckinConstant";

const screenW = Dimensions.get("window").width;
const happyItemBoxWidth = Display.w1(constant.WINDOW.width / 4);

export default class SelectCardTemplate extends NavView {
  constructor(props) {
    super(props);
    this.routersParams = this.props.navigation.state.params;
    this.state = {
      status: "init",
      defaultArray: [
        {
          id: "card_common_01",
          isShow: false,
          url: require("./images/card_common_01.png"),
        },
        {
          id: "card_common_02",
          isShow: false,
          url: require("./images/card_common_02.png"),
        },
        {
          id: "card_spring_01",
          isShow: false,
          url: require("./images/card_spring_01.png"),
        },
        {
          id: "card_spring_02",
          isShow: false,
          url: require("./images/card_spring_02.png"),
        },
        {
          id: "card_0000_01",
          isShow: false,
          url: require("./images/card_0000_01.png"),
        },
        {
          id: "card_0000_02",
          isShow: false,
          url: require("./images/card_0000_02.png"),
        },
        {
          id: "card_1225",
          isShow: false,
          url: require("./images/card_1225.png"),
        },
        {
          id: "card_365",
          isShow: false,
          url: require("./images/card_365.png"),
        },
        {
          id: "card_blue",
          isShow: false,
          url: require("./images/background_card_blue.png"),
        },
        {
          id: "card_yellow",
          isShow: false,
          url: require("./images/background_card_yellow.png"),
        },
        {
          id: "card_black",
          isShow: false,
          url: require("./images/background_card_brand.png"),
        },
        {
          id: "card_violet",
          isShow: false,
          url: require("./images/background_card_violet.png"),
        },
        {
          id: "card_control",
          isShow: false,
          url: require("./images/mainStore.png"),
        },
        {
          id: "card_51",
          isShow: false,
          url: require("./images/bg_51.png"),
        },
        {
          id: "card_52",
          isShow: false,
          url: require("./images/bg_52.png"),
        },
      ],
      selectDefaultArray: [],
      currentStylesId: "card_blue",
      happyArray: [],
      selectHappyArray: [],
      videoArray: [1],
      posterArray: [1],
      currentHappyItem: "",
      isShowRender: true, // 是否展示render的内容
    };
  }

  componentDidMount() {
    this._isMounted = true;
    this.getStyleAll();
    this.filterBusinessCard();
  }

  componentWillUnmount() {
    this._isMounted = false;
    DeviceEventEmitter.emit("combakToPointsDetail");
  }

  filterBusinessCard = () => {
    const merchantType =
      this.routersParams && this.routersParams.data.merchantType;
    let tempArray = [...this.state.defaultArray];
    tempArray.forEach((item) => {
      if ([CheckinConstant.ultimate].includes(merchantType)) {
        if (["card_control", "card_51", "card_52"].includes(item.id)) {
          item.forbid = true;
        }
      } else if ([CheckinConstant.channel].includes(merchantType)) {
        if (
          [
            "card_black",
            "card_violet",
            "card_control",
            "card_51",
            "card_52",
          ].includes(item.id)
        ) {
          item.forbid = true;
        }
      } else if ([CheckinConstant.merchant].includes(merchantType)) {
        if (
          [
            "card_yellow",
            "card_black",
            "card_violet",
            "card_control",
            "card_51",
            "card_52",
          ].includes(item.id)
        ) {
          item.forbid = true;
        }
      } else if ([CheckinConstant.personal365store].includes(merchantType)) {
        if (
          [
            "card_blue",
            "card_yellow",
            "card_black",
            "card_violet",
            "card_control",
            "card_51",
            "card_52",
          ].includes(item.id)
        ) {
          item.forbid = true;
        }
      }
    });
    this.setState({
      defaultArray: tempArray,
    });
  };

  // 365 和 365小店 的 话只有商务名片
  isShowOtherTemplate = () => {
    const merchantType =
      this.routersParams && this.routersParams.data.merchantType;
    return (
      merchantType === CheckinConstant.personal365 ||
      merchantType === CheckinConstant.personal365store
    );
  };

  maskView = (src = require("../../img/card/icon_choose.png")) => {
    return (
      <View
        style={[
          comStyles.absolute,
          comStyles.centerView,
          curStyles.maskBox,
          curStyles.defaultSize,
        ]}
      >
        <Image
          style={{ width: Display.w1(20), height: Display.w1(20) }}
          source={src}
        />
      </View>
    );
  };
  // 1. 常规名片
  businessItemView = (item, index) => {
    return (
      <TouchableOpacity
        activeOpacity={item.forbid ? 1 : 0.8}
        onPress={() => this.defaultSelectBg(item, index)}
        style={[
          comStyles.relative,
          curStyles.defaultSize,
          curStyles.defaultBox,
        ]}
        key={index}
      >
        <Image
          style={[curStyles.defaultSize, curStyles.defaultBoxMainImgBox]}
          source={item.url}
        />
        {item.isShow && this.maskView()}
        {item.forbid && this.maskView(require("../../img/card/icon_lock.png"))}
      </TouchableOpacity>
    );
  };
  // 2. 贺卡名片
  happyItemView = (item, index) => {
    return (
      <View style={curStyles.happyItemBox}>
        <MerchantClertImageItem
          onPress={this.happySelectItem}
          height={happyItemBoxWidth}
          width={happyItemBoxWidth}
          row={index}
          data={item}
          key={"festival" + index}
        />
      </View>
    );
  };
  // 3. 视频名片 - 为了代码整洁，统一使用数组传值
  videoItemView = () => {
    const { videoList } = this.state;
    return (
      <React.Fragment>
        <View style={[{ width: screenW - 30, height: Display.w1(90) }]}>
          <TouchableOpacity
            onPress={() => this.navCardEdit("video", null)}
            style={[
              comStyles.centerView,
              {
                backgroundColor: "#e9f4ff",
                borderRadius: 8,
                width: Display.w1(80),
                height: Display.w1(80),
              },
            ]}
          >
            <View style={[comStyles.centerView]}>
              <Image
                source={require("../../img/merchant/group/addVideoBg.png")}
                style={{
                  tintColor: global_mainColor.mainColor,
                  width: Display.w1(20),
                  height: Display.w1(20),
                }}
              ></Image>
              <TextView
                style={{
                  marginTop: 4,
                  fontSize: 10,
                  color: global_mainColor.mainColor,
                }}
              >
                请上传视频
              </TextView>
            </View>
          </TouchableOpacity>
        </View>
        <TextView style={[comStyles.fontLight12, comStyles.marginTop8]}>
          视频长度不能小于5秒或者大于5分钟
        </TextView>
      </React.Fragment>
    );
  };
  // 4 上传海报
  posterItemView = () => {
    const { videoList } = this.state;
    return (
      <React.Fragment>
        <View style={[{ width: screenW - 30, height: Display.w1(90) }]}>
          <TouchableOpacity
            onPress={() => this.navCardEdit("placard", null)}
            style={[
              comStyles.centerView,
              {
                backgroundColor: "#e9f4ff",
                borderRadius: 8,
                width: Display.w1(80),
                height: Display.w1(80),
              },
            ]}
          >
            <View style={[comStyles.centerView]}>
              <Image
                source={require("../../img/card/add.png")}
                style={{
                  tintColor: global_mainColor.mainColor,
                  width: Display.w1(20),
                  height: Display.w1(20),
                }}
              ></Image>
              <TextView
                style={{
                  marginTop: 4,
                  fontSize: 10,
                  color: global_mainColor.mainColor,
                }}
              >
                请上传海报
              </TextView>
            </View>
          </TouchableOpacity>
        </View>
      </React.Fragment>
    );
  };
  // 4. 类型框框
  boxView = (array, title) => {
    return (
      <View style={[curStyles.box, comStyles.centerView]}>
        <View style={[comStyles.line, comStyles.middle, curStyles.contentBox]}>
          {array.map((item, index) => {
            return (
              <View key={index}>
                {title === "商务名片"
                  ? this.businessItemView(item, index)
                  : title === "贺卡名片"
                  ? this.happyItemView(item, index)
                  : title === "视频名片"
                  ? this.videoItemView(item, index)
                  : title === "海报名片"
                  ? this.posterItemView(item, index)
                  : null}
              </View>
            );
          })}
        </View>
      </View>
    );
  };
  // 5. 容量组件
  mainView = () => {
    const { defaultArray, happyArray, videoArray, posterArray } = this.state;
    const merchantType =
      this.routersParams && this.routersParams.data.merchantType;
    return (
      <ScrollView
        style={[comStyles.container]}
        scrollIndicatorInsets={{ right: 1 }}
      >
        {this.boxView(defaultArray, "商务名片")}

        {!this.isShowOtherTemplate() && this.boxView(happyArray, "贺卡名片")}
        {!this.isShowOtherTemplate() && this.boxView(videoArray, "海报名片")}
        {!this.isShowOtherTemplate() && this.boxView(posterArray, "视频名片")}
      </ScrollView>
    );
  };

  render() {
    return (
      <View style={[comStyles.container, curStyles.container]}>
        <TitleBar leftView={this.getBackView()} titleView={"选择名片模版"} />
        <MultiView
          status={this.state.status}
          renderContentView={this.mainView}
        />
      </View>
    );
  }

  // 获取摸板背景图
  getStyleAll = () => {
    this.setState({ status: "loading" });
    api.getstyleall(
      this.getStyleSuccess,
      (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show("获取背景图片失败" + message, {
          duration: Toast.durations.SHORT,
          position: Toast.positions.CENTER,
        });
      }
    );
  };
  // 获取摸板背景图成功
  getStyleSuccess = (status, resultCode, message, data) => {
    this.setState({ status: "content" });
    if (!this._isMounted) return;
    if (!data) return;
    data.map((item, index) => {
      if (item.styleValue === "festival") {
        let parseJson = JSON.parse(item.jsonUrl[0]);
        let tempHappyArray = [];
        parseJson.imgUrl.map((happyItem, happyIndex) => {
          let tempUrl = {
            id: happyIndex,
            url: happyItem,
            isShow: false,
          };
          tempHappyArray.push(tempUrl);
        });
        this.setState({
          happyArray: tempHappyArray,
        });
        let tempArray = [];
        for (let i = 0; i < 10; i++) {
          let obj = {
            bgmUrl: parseJson.bgmUrl[i],
            bgskin: parseJson.bgskin[i],
            boxUrl: parseJson.boxUrl[i],
            clerkskin: parseJson.clerkskin[i],
            imgUrl: parseJson.imgUrl[i],
            pendant: parseJson.pendant[i],
          };
          tempArray.push(obj);
        }
        this.setState({
          selectHappyArray: tempArray,
        });
      }

      if (item.styleValue === "business_lucency") {
        // 商务名片皮肤
        let parseJson = JSON.parse(item.jsonUrl[0]);
        let tempArray = [];
        CLERK_TYPE.map((defaultItem, defaultIndex) => {
          tempArray[defaultItem] = {
            bgSkin: parseJson.bgskin[defaultIndex],
            clerkSkin: parseJson.clerkskin[defaultIndex],
          };
        });
        console.warn('selectDefaultArray:', tempArray)
        this.setState({
          selectDefaultArray: tempArray,
        });
      }
    });
  };

  /**
   * 点击的时候直接选择当前模版并跳转下一个页面
   */
  happySelectItem = (e) => {
    const { happyArray } = this.state;
    this.filterArray(happyArray, e);
    this.initSelectData("festival");
    this.setState(
      {
        currentStylesId: e.id,
      },
      () => {
        this.navCardEdit("festival", e.id);
      }
    );
  };
  defaultSelectBg = (e) => {
    const { defaultArray } = this.state;
    if (e.forbid) return;
    this.filterArray(defaultArray, e);
    this.initSelectData("business");
    this.setState(
      {
        currentStylesId: e.id,
      },
      () => {
        this.navCardEdit("business", e.id);
      }
    );
  };
  // 点击选择状态数据初始化
  initSelectData = (type) => {
    const { happyArray, defaultArray } = this.state;
    let tempArray = type === "business" ? happyArray : defaultArray;
    tempArray.map((item, index) => {
      item.isShow = false;
    });
    if (type === "business") {
      this.setState({
        happyArray: tempArray,
      });
    } else {
      this.setState({
        defaultArray: tempArray,
      });
    }
  };
  // 选定状态的判断
  filterArray = (array, e) => {
    let tempArray = array;
    tempArray.map((item) => {
      if (item.id === e.id) {
        item.isShow = true;
      } else {
        item.isShow = false;
      }
    });
    this.setState({
      array: tempArray,
    });
  };
  // router
  navCardEdit = (styleType, id) => {
    const { currentStylesId, selectDefaultArray, selectHappyArray } =
      this.state;
    // todo：暂时这样处理，365的企业生成的styleId就是365
    const data = Object.assign({}, this.props.navigation.state.params, {
      styleType: styleType,
      selectedBgId: id,
      currentBgs:
        styleType === "business"
          ? selectDefaultArray[currentStylesId]
          : selectHappyArray[currentStylesId],
    });
    this.openView("MerchantClertEdit", data);
  };
}

const curStyles = StyleSheet.create({
  container: {
    paddingBottom: Display.w1(12),
  },
  box: {
    marginTop: Display.w1(12),
    paddingVertical: Display.w1(12),
  },
  contentBox: {
    flexWrap: "wrap",
    padding: Display.w1(8),
  },
  titleFont: {
    fontSize: 16,
    color: "#37424D",
    fontWeight: "bold",
    marginBottom: Display.w1(16),
    textAlign: "left",
    width: Display.w1(343),
  },
  happyItemBox: {
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#f6f6f6",
    margin: Display.w1(8),
  },
  defaultBox: {
    backgroundColor: "white",
    margin: Display.w1(7.5),
    borderRadius: Display.w1(8),
  },
  defaultSize: {
    width: Display.w1(164),
    height: Display.w1(96),
  },
  defaultBoxMainImgBox: {
    borderRadius: Display.w1(8),
  },
  subUrlImgBox: {
    right: Display.w1(12),
    bottom: Display.w1(15),
  },
  maskBox: {
    top: 0,
    left: 0,
    borderRadius: Display.w1(8),
    backgroundColor: "rgba(33,33,33,0.44)",
  },
});
