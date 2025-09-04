import React, { Fragment }  from 'react'
import {
    View, TouchableOpacity, Image, StyleSheet, ImageBackground, Platform
} from 'react-native'
import PropTypes from 'prop-types'
import comStyles from "../../../core/styles"
import NavView from "../../../core/NavView"
import TitleBar from "../../../component/TitleBar";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import util from "../../../core/util";

let titleHeight = Platform.OS === 'ios' ? 44 + util.iphoneStatusBarHeight() : 44

class Title extends NavView {
    constructor(props) {
        super(props)
    }
    static props = {
        router: PropTypes.func
    }
    render () {
        return (
            <ImageBackground source={require('../images/bg.png')} style={curStyle.bgContianer}>
                { this.TitleView() }
            </ImageBackground>
        )
    }
    TitleView() {
        const { router } = this.props
        const rightView = <TouchableOpacity onPress={() => router('searchPage')} style={[comStyles.line, comStyles.middle, {paddingRight: Display.w1(15)}]}>
            <Image source={require("../images/icon_search.png")} style={{tintColor:"white",width:Display.w1(14),height:Display.w1(14)}}></Image>
        </TouchableOpacity>
        return (
            <TitleBar statusBarIsWhite={true} leftView={this.getBackView('bgWhite')}  titleView={'我的收藏'}  rightView={rightView} titleColor={'white'} backgroundColor={'rgba(1, 1, 1, 0)'}></TitleBar>
        )
    }
    ButtonNavClerkView() {
        const { router } = this.props
        const NAV_NAME = '名片收藏'
        return (
            <ImageBackground source={require('../images/idcard.png')} style={[curStyle.bgBox]}>
                <TouchableOpacity style={[curStyle.buttonBox]}  onPress={() => router('clearPage')} >
                    <View style={[curStyle.clerkButtonBox]}>
                        <TextView style={curStyle.clerkFont}>{NAV_NAME}</TextView>
                        <Image source={require('../images/icon_back_blue.png')} style={[curStyle.arrowBox]}/>
                    </View>
                </TouchableOpacity>
            </ImageBackground>
        )
    }
}

export default Title

const curStyle = StyleSheet.create({
    bgContianer: {
        // width: Display.w1(375),
        // height: Display.w1(200 - 72 - 42)
        height: Display.w1(54 + titleHeight),
        minHeight: Display.w1(72),
    },
    titleContiner: {
        flex: 1,
        flexDirection: 'column',
    },
    // titleBox: {
    //     position: 'absolute',
    //     width: '100%',
    // },
    buttonBox: {
        width: Display.w1(343),
        height: Display.w1(72 + titleHeight),
        // marginTop: Display.w1(titleHeight + 12),
    },
    bgBox: {
        width: Display.w1(343),
        height: Display.w1(72),
    },
    arrowBox: {
        width: Display.w1(14),
        height: Display.w1(14)
    },
    clerkFont: {
        fontSize: 18,
        color: global_mainColor.mainColor
    },
    clerkButtonBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: Display.w1(105),
        position: 'absolute',
        right: Display.w1(16),
        top: Display.w1(32)
    }
})
