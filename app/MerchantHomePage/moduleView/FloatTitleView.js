import React, {PureComponent} from 'react';

import {
    Text,
    View,
    ListView,
    TouchableOpacity,
    Image,
} from 'react-native';

import PropTypes from 'prop-types';

import StatusBarAndroid from "../../component/StatusBarAndroid";
import StatusBarIos from "../../component/StatusBar";

import constant from "../../core/constant";
import util from "../../core/util";
import styles from "../../core/styles";
import press from "../../core/press";
import Display from "../../core/Display";

import ShoppingCartEnterIcon from "../../shoppingcart/ShoppingCartEnterIcon";
import NavView from "../../core/NavView";

class FloatTitleView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            titleBgColor: "#ffffff00",
            statusBgColor: "#ffffff",
            isWhite:true,
        };
    }

    static defaultProps = {
        data:null,
        onLayout:null,
        onPressShare:null,
    };

    props : {
        data:any,
        onLayout:PropTypes.func,
        onPressShare:PropTypes.func,
    };

    getShopCardRef = () => {
        if (this.shoppingIconRef) {
            return this.shoppingIconRef;
        }
        return null;
    }

    setColor = (isWhite) => {
        this.setState({isWhite:isWhite})
    }

    render () {
        var swiperList = this.props.data && this.props.data.albumBg ? this.props.data.albumBg : [];
        //分享卡片
        var shareImage = util.getMerchantInfoHeadimg(this.props.data);
        if (shareImage == "") {
            if (swiperList && swiperList.length > 0) {
                shareImage = swiperList[0];
            }
        }

        return (
            <View style={[styles.absolute, {top: 0, backgroundColor: this.state.titleBgColor}]}
                  onLayout={(e) => {
                      let {height, y} = e.nativeEvent.layout;
                      if (this.props.onLayout) {
                          this.props.onLayout(height);
                      }
                  }}
            >
                <StatusBarAndroid isWhite={this.state.isWhite}/>
                <StatusBarIos isWhite={this.state.isWhite}/>
                <View style={[styles.line, styles.middle, {height: Display.w1(44), width: constant.WINDOW.width, paddingRight: Display.w1(16)}]}>
                    <TouchableOpacity style={[styles.center, {
                        height: '100%',
                        paddingHorizontal: Display.w1(16),
                        padding: Display.w1(16),
                        paddingRight: Display.w1(30),
                    }
                    ]}
                                      onPress={() => {
                                          this.exitView();
                                          if (this.liveCallBack && this.focusClick == 1) {
                                              this.liveCallBack();
                                          }
                                      }}>
                        <View style={[styles.line, styles.middle, {height: Display.w1(60), width: Display.w1(100)}]}>
                            {
                                this.state.statusBgColor == "black" ?
                                    <View style={[styles.centerView, {
                                        height: Display.w1(26),
                                        width: Display.w1(26),
                                    }]}>
                                        <Image style={{
                                            resizeMode: 'contain',
                                            width: Display.w1(10),
                                            height: Display.w1(16)
                                        }} source={require("../../img/merchant/back.png")}></Image>
                                    </View>
                                    :
                                    <View style={[styles.centerView, {
                                        height: Display.w1(26),
                                        width: Display.w1(26),
                                    }]}>
                                        <Image
                                            style={{
                                                resizeMode: 'contain',
                                                width: Display.w1(26),
                                                height: Display.w1(26)
                                            }}
                                            source={require("../../img/merchant/backColor.png")}></Image>
                                    </View>
                            }
                        </View>
                    </TouchableOpacity>
                    <View style={styles.flex}/>
                    <View style={[styles.centerView, {
                        marginRight: Display.w1(12),
                        height: Display.w1(35),
                        width: Display.w1(30),
                    }]}>
                        <ShoppingCartEnterIcon onPause={this.props.videoRefPause}
                                               ref={(ref) => {
                                                   this.shoppingIconRef = ref;
                                               }} paddingRight={0}/>
                    </View>
                    <TouchableOpacity onPress={press.onLogin(this.props.onPressShare, shareImage)} style={[styles.centerView, {
                        height: Display.w1(35),
                        width: Display.w1(30),
                    }]}>

                        {
                            this.state.statusBgColor == "black" ?
                                <Image source={require("../../img/merchant/shareBlock.png")}
                                       style={{width: Display.w1(26), height: Display.w1(26)}}/>
                                : <Image source={require("../../img/merchant/shareBlock1.png")}
                                         style={{width: Display.w1(26), height: Display.w1(26)}}/>
                        }
                    </TouchableOpacity>
                </View>
            </View>
        )
    }
}

export default FloatTitleView;
