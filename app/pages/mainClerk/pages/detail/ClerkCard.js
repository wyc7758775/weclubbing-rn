import React, { PureComponent } from "react";
import {
  View,
  TouchableOpacity,
  ImageBackground,
  Image,
  StyleSheet,
  Dimensions,
  DeviceEventEmitter,
} from "react-native";

import styles from "../../../../core/styles";
import Display from "../../../../core/Display";
import TextView from "../../../../component/TextView";
import AnimationAshak from "./components/AnimationAshak";
import ImageCache from "../../../../component/ImageCache";

import api from "../../../../core/api";
import press from "../../../../core/press";
import { filter365Name } from "../../../../core/util";
import RelateMerchantListModule from "./relateMerchantListModule";
import { Animated } from "react-native";
import { templateFontColor } from "../../../../card/detail/util";
import { cardMerchantIcon } from "../../assets/util";

const screenW = Dimensions.get("window").width;

/**
 * 两种模式：真实模式 - 预览模式
 * 后者相比前者的话即使不能进行任何的操作
 */

const ABLE_ANIMATION = ["card_black", "card_violet"];
export default class ClerkCard extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isShow: global_currentIsShowRelateMerchant,
    };
  }

  ClerkCard = () => {
    const { clerkData, clerkSkinUrl, isPreLook } = this.props;
    const { merchantCertified, styleType } = clerkData;
    const curStyleId = styleType !== 'business'? 'card_blue': clerkData.styleId
    const { clerkBacakgroundColor } = templateFontColor({
      type: curStyleId ,
    });
    const borderRadiusStyles = this.state.isShow
      ? {}
      : {
          borderBottomLeftRadius: Display.w1(12),
          borderBottomRightRadius: Display.w1(12),
        };
    return (
      <AnimationAshak isStart={ABLE_ANIMATION.includes(clerkData.styleId)}>
        <View
          style={[
            styles.centerView,
            curStyles.container,
            {
              borderTopLeftRadius: Display.w1(12),
              borderTopRightRadius: Display.w1(12),
              backgroundColor: clerkBacakgroundColor,
            },
            borderRadiusStyles,
          ]}
        >
          <ImageBackground
            resizeMode={"cover"}
            style={[curStyles.backgroundStyle]}
            imageStyle={[
              {
                borderTopLeftRadius: Display.w1(12),
                borderTopRightRadius: Display.w1(12),
              },
              borderRadiusStyles,
            ]}
            source={clerkSkinUrl}
          >
            <React.Fragment>
              {this.UserProfiler()}
              {this.UserBaseInfo()}
            </React.Fragment>

            {this.NavMerchantBtn()}

            {merchantCertified === 0 ? this.UnauthenticatedIcon() : null}
          </ImageBackground>
        </View>
        <RelateMerchantListModule
          ref={(ref) => (this.relateMerchantRef = ref)}
          styleType={styleType}
          isPreLook={isPreLook}
          isShow={this.state.isShow}
          clerkList={this.props.clerkList}
          copyFont={this.props.userBaseData.copyFont}
          copyBgColor={this.props.userBaseData.copyBgColor}
          styleId={clerkData.styleId}
        />
      </AnimationAshak>
    );
  };

  UserHeadImage = () => {
    const { headimg, styleId } = this.props.clerkData;
    const currentSource =
      styleId === "card_1225" ? require("../../images/shengdanborder.png") : "";
    const imageView = (
      <TouchableOpacity
        onPress={this.props.openimage}
        style={[styles.editLine, curStyles.ProfilerBtn, styles.centerView]}
      >
        <ImageCache
          source={api.toSource(headimg)}
          width={Display.w1(58)}
          height={Display.w1(58)}
          borderRadius={Display.w1(12)}
          quality={50}
        />
      </TouchableOpacity>
    );
    if (currentSource === "") {
      return (
        <View style={[curStyles.ProfilerBgBox, curStyles.imageBorderView]}>
          {imageView}
        </View>
      );
    }
    return (
      <ImageBackground
        resizeMode={"cover"}
        style={[curStyles.ProfilerBgBox]}
        imageStyle={[{ borderRadius: Display.w1(12) }]}
        source={currentSource}
      >
        {imageView}
      </ImageBackground>
    );
  };

  UserProfiler = () => {
    const { name, position } = this.props.clerkData;
    return (
      <View style={[styles.line]}>
        {this.UserHeadImage()}
        <View style={[curStyles.ProfilerInfoBox, styles.justifyAround]}>
          <TextView
            ellipsizeMode={"tail"}
            numberOfLines={2}
            style={[
              styles.fontDeep20,
              {
                width: Display.w1(158),
                color: this.props.mainColor,
              },
            ]}
          >
            {name}
          </TextView>
          <View style={[styles.line, styles.middle]}>
            <TextView
              ellipsizeMode={"tail"}
              numberOfLines={1}
              style={[
                styles.fontDeep12,
                {
                  maxWidth: Display.w1(120),
                  color: this.props.mainColor,
                  marginLeft: Display.w1(4),
                },
              ]}
            >
              {position}
            </TextView>
            {!this.props.isMind ? this.CollectBtn() : null}
          </View>
        </View>
      </View>
    );
  };
  merchantIcon = () => {
    const icon = cardMerchantIcon({
      merchantType: this.props.clerkData.merchantType,
    });
    if (!icon) return null;
    return (
      <Image
        source={icon}
        style={{
          marginLeft: Display.w1(4),
          width: Display.w1(52),
          height: Display.w1(15),
        }}
        resizeMode={"stretch"}
      />
    );
  };

  UserBaseInfo = () => {
    const { wx, merchantName } = this.props.clerkData;
    const {
      copyFont,
      copyBgColor,
      addr,
      handleClipboard,
      handleNavLocationFullScreen,
    } = this.props.userBaseData;
    const { isMind, isPreLook } = this.props;

    return (
      <View style={{ height: Display.w1(103) }}>
        <React.Fragment>
          <View style={{ flex: 1 }} />
          <View style={[styles.line, styles.middle]}>
            {this.UserBaseInfoName({ name: `微信：${wx || "无"}` })}
            <TouchableOpacity
              onPress={() => handleClipboard(wx)}
              style={[
                curStyles.copyBtn,
                {
                  backgroundColor: copyBgColor,
                  borderColor: copyFont,
                },
                styles.centerView,
              ]}
            >
              <TextView style={{ color: copyFont, fontSize: 10 }}>
                复制
              </TextView>
            </TouchableOpacity>
            <View style={{ flex: 1 }} />
            {this.props.isShowOggle ? (
              <TouchableOpacity
                style={[
                  { width: Display.w1(28), height: Display.w1(24) },
                  styles.centerView,
                ]}
                onPress={() => {
                  this.relateMerchantRef && this.relateMerchantRef.oggle();
                  this.setState({
                    isShow: !this.state.isShow,
                  });
                }}
              >
                <Animated.View
                  style={{
                    transform: [
                      {
                        rotate: !this.state.isShow ? "0deg" : "180deg",
                      },
                    ],
                  }}
                >
                  <Image
                    resizeMode={"stretch"}
                    style={{
                      width: Display.w1(12),
                      height: Display.w1(9),
                      tintColor: copyFont,
                    }}
                    source={require("../../../../img/sortDown.png")}
                  />
                </Animated.View>
              </TouchableOpacity>
            ) : null}
          </View>
        </React.Fragment>
        <View style={{ flex: 1 }} />
        <View style={[styles.line]}>
          <TextView
            style={[
              styles.fontDeep12,
              {
                color: this.props.mainColor,
              },
            ]}
          >
            公司：
          </TextView>
          <TextView
            selectable={true}
            style={[
              styles.fontDeep12,
              {
                color: this.props.mainColor,
                maxWidth: Display.w1(226),
              },
            ]}
          >
            {filter365Name(merchantName)}
          </TextView>
          {this.merchantIcon()}
        </View>
        <View style={{ flex: 1 }} />
        <TouchableOpacity
          activeOpacity={1}
          onPress={press.onPress(() => {
            if (isPreLook) return;
            handleNavLocationFullScreen();
          })}
        >
          <View style={[styles.line]}>
            <View style={[styles.line]}>
              <TextView
                selectable={true}
                style={[
                  styles.fontDeep12,
                  {
                    color: this.props.mainColor,
                  },
                ]}
              >
                地址：
              </TextView>
              <TextView
                numberOfLines={2}
                selectable={true}
                style={[
                  styles.fontDeep12,
                  {
                    color: this.props.mainColor,
                    maxWidth: !this.props.isMind
                      ? Display.w1(190)
                      : Display.w1(218),
                  },
                ]}
              >
                {addr}
              </TextView>
            </View>
            <View
              style={[
                styles.centerView,
                curStyles.copyBtn,
                ,
                styles.centerView,
                {
                  backgroundColor: copyBgColor,
                  borderColor: copyFont,
                },
              ]}
            >
              <TextView style={{ color: copyFont, fontSize: 10 }}>
                导航
              </TextView>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  UserBaseInfoName = ({ name }) => {
    if (!this.props.isShowWxPhone) {
      name = `微信：***********`;
    }
    return (
      <TextView
        style={[
          styles.fontDeep12,
          {
            color: this.props.mainColor,
            lineHeight: 20,
          },
        ]}
      >
        {name}
      </TextView>
    );
  };

  UnauthenticatedIcon = () => {
    return (
      <View style={[styles.absolute, curStyles.UnauthenticatedIconBox]}>
        <Image
          style={curStyles.UnauthenticatedIconImg}
          source={require("../../../../img/merchant/merchantNotPass_w.png")}
        />
      </View>
    );
  };

  CollectBtn = () => {
    const { collectUrl, handleColoctClerk, follow, mainColor } =
      this.props.cllectData;

    return (
      <View style={[styles.line, styles.middle]}>
        <View style={[curStyles.lineBox, { backgroundColor: mainColor }]} />
        <TouchableOpacity
          onPress={handleColoctClerk}
          style={[
            curStyles.coloctBox,
            styles.line,
            styles.centerView,
            { borderColor: mainColor },
          ]}
        >
          <Image
            style={[curStyles.coloctImgBox, { tintColor: mainColor }]}
            source={collectUrl}
          />
          <TextView style={[curStyles.coloctFontText, { color: mainColor }]}>
            {!follow ? "收藏名片" : "取消收藏"}
          </TextView>
        </TouchableOpacity>
      </View>
    );
  };

  NavMerchantBtn = () => {
    const { handleNavMerchant } = this.props.nvaMerchantData;
    if (this.props.clerkData.merchantType === "365") {
      return null;
    }
    return (
      <TouchableOpacity
        style={[
          styles.centerView,
          styles.absolute,
          curStyles.navMerchantBtnBox,
          { backgroundColor: this.props.enterBgColor },
        ]}
        onPress={handleNavMerchant}
      >
        <View
          style={[
            styles.centerView,
            styles.line,
            {
              width: Display.w1(82),
              height: Display.w1(28),
            },
          ]}
        >
          <Image
            style={{ width: Display.w1(16), height: Display.w1(16) }}
            source={require("../../../../card/detail/images/icon_enterprise.png")}
          />
          <TextView
            style={{
              fontSize: 12,
              color: "#E6C3A0",
              marginLeft: Display.w1(6),
            }}
          >
            进入企业
          </TextView>
        </View>
      </TouchableOpacity>
    );
  };

  render() {
    return this.ClerkCard();
  }
}

const curStyles = StyleSheet.create({
  container: {
    width: screenW - Display.w1(30),
    // height: Display.w1(220),
    backgroundColor: "transparent",
    overflow: "hidden",
  },
  backgroundStyle: {
    borderRadius: Display.w1(12),
    width: Display.w1(343),
    height: Display.w1(213),
    padding: Display.w1(20),
    backgroundColor: "grey",
  },
  navMerchantBtnBox: {
    top: 0,
    right: 0,
    height: Display.w1(34),
    backgroundColor: "#222327",
    borderBottomLeftRadius: Display.w1(12),
    borderTopRightRadius: Display.w1(12),
  },
  ProfilerBtn: {
    width: Display.w1(62),
    height: Display.w1(62),
    borderRadius: Display.w1(12),
    overflow: "hidden",
  },
  imageBorderView: {
    width: Display.w1(62),
    height: Display.w1(62),
    borderRadius: Display.w1(12),
    backgroundColor: "white",
    overflow: "hidden",
  },
  ProfilerBgBox: {
    width: Display.w1(62),
    height: Display.w1(62),
    borderRadius: Display.w1(12),
  },
  ProfilerInfoBox: {
    marginLeft: Display.w1(10),
    paddingTop: Display.w1(5),
  },
  copyBtn: {
    marginLeft: Display.w1(5),
    width: Display.w1(36),
    height: Display.w1(20),
    borderRadius: Display.w1(18),
    borderWidth: StyleSheet.hairlineWidth,
  },
  navBtn: {
    marginLeft: Display.w1(5),
    width: Display.w1(48),
    height: Display.w1(26),
    borderRadius: Display.w1(18),
    marginTop: -Display.w1(0),
    borderWidth: StyleSheet.hairlineWidth,
  },
  UnauthenticatedIconBox: {
    right: Display.w1(16),
    top: Display.w1(80),
  },
  UnauthenticatedIconImg: {
    width: Display.w1(56),
    height: Display.w1(56),
  },
  lineBox: {
    width: Display.w1(2),
    height: Display.w1(12),
    backgroundColor: "#fff",
    marginLeft: Display.w1(8),
    marginRight: Display.w1(8),
  },
  coloctBox: {
    width: Display.w1(74),
    height: Display.w1(18),
    borderWidth: 1,
    borderColor: "#fff",
    borderRadius: Display.w1(18),
  },
  coloctImgBox: {
    width: Display.w1(10),
    height: Display.w1(10),
    marginRight: Display.w1(5),
  },
  coloctFontText: {
    fontSize: 11,
    color: "#fff",
  },
});
