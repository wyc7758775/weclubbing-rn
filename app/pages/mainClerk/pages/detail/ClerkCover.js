/**
 * @activeName: 新增
 * @description:
 * @Author: wuyucun
 * @Date: 1/18/21
 */
import React, { PureComponent } from "react";
import {
  View,
  StyleSheet,
  Platform,
  Image,
  TouchableOpacity,
  Dimensions,
  ImageBackground,
} from "react-native";

import Display from "../../../../core/Display";
import styles from "../../../../core/styles";
import api from "../../../../core/api";
import ImageCache from "../../../../component/ImageCache";
import TextView from "../../../../component/TextView";

const screenW = Dimensions.get("window").width;
import { templateFontColor } from "../../../../card/detail/util";
import { filter365Name } from "../../../../core/util";
import constant from "../../../../core/constant";

export default class ClerkCover extends PureComponent {
  constructor(props) {
    super(props);
  }

  render() {
    return this._androidRender();
    // if (Platform.OS === 'ios') {
    //     return this._iosRender();
    // } else {
    //     return this._androidRender();
    // }
  }

  _androidRender = () => {
    let { dataitem, getClerkView, getClerKBgSuccess } = this.props;
    let { mainColor } = templateFontColor({ type: dataitem.styleId });

    let clerkSkinUrl = api.toSource(
      `${dataitem.clerkskinUrl}?x-oss-process=image/resize,w_600`
    );

    let bgSkinUrl = api.toSource(`${dataitem.bgskinUrl}?x-oss-process=image/resize,w_300`);

    if (dataitem.styleType !== "business") {
      clerkSkinUrl = require("../../../../card/detail/images/background_blue.png");
      mainColor = "#fff";
      bgSkinUrl = require("../../../../card/detail/images/background_blue2.png");
    }

    return (
      <View
        ref={getClerkView}
        style={{
          // padding: Display.w1(12),
          backgroundColor: "#F6F6F6",
          position: "absolute",
          top: Display.w1(-1060),
          left: 0,
          zIndex: -2000,
        }}
      >
        <View style={[styles.relative]}>
          <Image
            style={[
              styles.absolute,
              {
                width: screenW,
                height: Display.w1(160),
                zIndex: -99,
              },
            ]}
            source={bgSkinUrl}
          />
          <View style={[{ height: Display.w1(48) }]} />
          <View style={{ padding: Display.w1(12) }}>
            <View
              style={[
                styles.centerView,
                {
                  width: screenW - Display.w1(30),
                  height: Display.w1(220 + 0),
                  borderRadius: Display.w1(12),
                  overflow: "hidden",
                },
              ]}
            >
              <ImageBackground
                onLoad={() => {
                  getClerKBgSuccess();
                }}
                resizeMode={"stretch"}
                style={[
                  {
                    width: screenW - Display.w1(30),
                    height: Display.w1(220),
                    padding: Display.w1(20),
                  },
                ]}
                source={clerkSkinUrl}
              >
                <View style={[{ height: Display.w1(220) }]}>
                  <View style={[styles.line, { height: Display.w1(70) }]}>
                    <View
                      style={[
                        styles.editLine,
                        {
                          width: Display.w1(62),
                          height: Display.w1(62),
                          borderRadius: Display.w1(12),
                          borderStyle: "solid",
                          borderWidth: 2,
                          borderColor: "#ffffff",
                          overflow: "hidden",
                        },
                      ]}
                    >
                      <ImageCache
                        source={api.toSource(dataitem.headimg)}
                        width={Display.w1(58)}
                        height={Display.w1(58)}
                      />
                    </View>
                    <View
                      style={[
                        styles.left,
                        {
                          width: Display.w1(168),
                          // height: Display.w1(62),
                          marginLeft: Display.w1(23),
                          paddingTop: Display.w1(5),
                        },
                      ]}
                    >
                      <TextView
                        ellipsizeMode={"tail"}
                        numberOfLines={1}
                        style={[
                          styles.fontDeep20,
                          styles.flex,
                          {
                            width: Display.w1(168),
                            color: mainColor,
                          },
                        ]}
                      >
                        {dataitem.name}
                      </TextView>
                      <TextView
                        ellipsizeMode={"tail"}
                        numberOfLines={1}
                        style={[
                          styles.fontDeep12,
                          styles.flex,
                          {
                            width: Display.w1(168),
                            marginTop: Display.w1(5),
                            color: mainColor,
                          },
                        ]}
                      >
                        {dataitem.position}
                      </TextView>
                    </View>
                  </View>
                  <View style={[{ marginTop: Display.w1(4) }]}>
                    <TextView
                      style={[
                        styles.fontWhite13,
                        styles.marginTop4,
                        { color: mainColor },
                      ]}
                    >
                      公司：{filter365Name(dataitem.merchantName)}
                    </TextView>
                    <TextView
                      style={[
                        styles.fontWhite13,
                        styles.marginTop4,
                        { color: mainColor },
                      ]}
                    >
                      微信：{dataitem.wx || "暂无"}
                    </TextView>
                    <TextView
                      style={[
                        styles.fontWhite13,
                        styles.marginTop4,
                        {
                          marginRight: Display.w1(15),
                          color: mainColor,
                        },
                      ]}
                    >
                      地址：{dataitem.merchantAddr}
                    </TextView>
                  </View>
                </View>
                {/*未认证图标*/}
                {dataitem.merchantCertified == 0 ? (
                  <View
                    style={[
                      styles.absolute,
                      { right: Display.w1(16), top: Display.w1(80) },
                    ]}
                  >
                    <Image
                      style={{ width: Display.w1(56), height: Display.w1(56) }}
                      source={require("../../../../img/merchant/merchantNotPass_w.png")}
                    />
                  </View>
                ) : null}
              </ImageBackground>
            </View>
          </View>
        </View>
      </View>
    );
  };

  _iosRender = () => {
    let { dataitem, getClerkView, linkUrl, shareUrl, getClerKBgSuccess } =
      this.props;
    let { mainColor } = templateFontColor({ type: dataitem.styleId });

    let clerkSkinUrl = api.toSource(
      `${dataitem.clerkskinUrl}?x-oss-process=image/resize,w_600`
    );
    if (dataitem.styleType !== "business") {
      clerkSkinUrl = require("../../../../card/detail/images/background_blue.png");
      mainColor = "#fff";
    }

    return (
      <View
        ref={getClerkView}
        style={{
          padding: Display.w1(15),
          width: constant.WINDOW.width,
          backgroundColor: "#F6F6F6",
          position: "absolute",
          top: Display.w1(-1060),
          left: 0,
          zIndex: -2000,
        }}
      >
        <View
          style={[
            styles.line,
            styles.middle,
            styles.justifyAround,
            { height: Display.w1(24) },
          ]}
        />
        <View
          style={[
            styles.centerView,
            {
              width: screenW - Display.w1(30),
              height: Display.w1(220 + 0),
              borderRadius: Display.w1(12),
              overflow: "hidden",
            },
          ]}
        >
          <ImageBackground
            onLoad={() => {
              getClerKBgSuccess();
            }}
            resizeMode={"stretch"}
            style={[
              {
                width: screenW - Display.w1(30),
                height: Display.w1(220 + 0),
                padding: Display.w1(20),
              },
            ]}
            source={clerkSkinUrl}
          >
            <View style={[{ height: Display.w1(220 + 0) }]}>
              <View style={[styles.line, { height: Display.w1(70) }]}>
                <TouchableOpacity>
                  <View
                    style={[
                      styles.editLine,
                      {
                        width: Display.w1(62),
                        height: Display.w1(62),
                        borderRadius: Display.w1(12),
                        borderStyle: "solid",
                        borderWidth: 2,
                        borderColor: "#ffffff",
                        overflow: "hidden",
                      },
                    ]}
                  >
                    <ImageCache
                      source={api.toSource(dataitem.headimg)}
                      width={Display.w1(58)}
                      height={Display.w1(58)}
                      quality={50}
                    />
                  </View>
                </TouchableOpacity>
                <View
                  style={[
                    styles.left,
                    {
                      width: Display.w1(168),
                      height: Display.w1(62),
                      marginLeft: Display.w1(23),
                      paddingTop: Display.w1(5),
                    },
                  ]}
                >
                  <TextView
                    ellipsizeMode={"tail"}
                    numberOfLines={1}
                    style={[
                      styles.fontDeep20,
                      styles.flex,
                      { width: Display.w1(168), color: mainColor },
                    ]}
                  >
                    {dataitem.name}
                  </TextView>
                  <TextView
                    ellipsizeMode={"tail"}
                    numberOfLines={1}
                    style={[
                      styles.fontDeep12,
                      styles.flex,
                      {
                        width: Display.w1(168),
                        marginTop: Display.w1(5),
                        color: mainColor,
                      },
                    ]}
                  >
                    {dataitem.position}
                  </TextView>
                </View>
              </View>
              <View style={[{ marginTop: Display.w1(10) }]}>
                <TextView
                  style={[
                    styles.fontWhite13,
                    styles.marginTop4,
                    { color: mainColor },
                  ]}
                >
                  公司：{filter365Name(dataitem.merchantName)}
                </TextView>
                <TextView
                  style={[
                    styles.fontWhite13,
                    styles.marginTop4,
                    { color: mainColor },
                  ]}
                >
                  微信：{dataitem.wx || "***"}
                </TextView>
                <TextView
                  style={[
                    styles.fontWhite13,
                    styles.marginTop4,
                    { marginRight: Display.w1(15), color: mainColor },
                  ]}
                >
                  地址：{dataitem.merchantAddr}
                </TextView>
              </View>
            </View>
            {/*未认证图标*/}
            {dataitem.merchantCertified == 0 ? (
              <View
                style={[
                  styles.absolute,
                  { right: Display.w1(16), top: Display.w1(80) },
                ]}
              >
                <Image
                  style={{ width: Display.w1(56), height: Display.w1(56) }}
                  source={require("../../../../img/merchant/merchantNotPass_w.png")}
                />
              </View>
            ) : null}
          </ImageBackground>
        </View>
        <View
          style={[
            styles.line,
            styles.middle,
            styles.justifyAround,
            { height: Display.w1(24) },
          ]}
        ></View>
      </View>
    );
  };
}
