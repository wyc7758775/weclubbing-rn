import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    TouchableOpacity,
    Dimensions,
    ImageBackground
} from "react-native";
import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import ImageCache from "../../component/ImageCache";
import api from "../../core/api";
import TextView from "../../component/TextView";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class LiveEndView extends Component<{}> {

    constructor(props) {
        super(props);
    }

    connectionFailsView = () => {
        const { chatroomData, infoData, winWidth, winHeight, startLive, stopLive } = this.props;
        if (!infoData || infoData == null ||infoData == undefined) {
            return null;
        }
        let chatRoomImage = infoData && infoData.headimg ? infoData.headimg : infoData && infoData.bgUrls && infoData.bgUrls.length > 0 ? infoData.bgUrls[0] : 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
        if (infoData && infoData.headimg && infoData.headimg != null && infoData.headimg != undefined) {
            chatRoomImage = infoData.headimg;
        }
        if (chatroomData && chatroomData.bgUrl && chatroomData.bgUrl != '' && chatroomData.bgUrl != null && chatroomData.bgUrl != undefined){
            chatRoomImage = chatroomData.bgUrl;
        }
        let merchantName = infoData.name ? infoData.name : '企业';

        return (
            <ImageBackground source={require('../../img/huanxinIM/home_masking.png')}
                             style={[styles.centerView, {
                                 width: winWidth,
                                 height: winHeight,
                             }]}>
                <View style={[{height: '100%', width: '100%'}]}>
                    <ImageCache width={winWidth} height={winHeight}
                                source={api.toSource(chatRoomImage)}/>
                    <View style={[styles.absolute, {
                        height: '100%',
                        width: '100%',
                        backgroundColor: '#6e7f87',
                        opacity: 0.6
                    }]}></View>
                </View>
                <View style={[styles.absolute, styles.centerView, {padding: 20}]}>
                    <View style={[styles.centerView]}>
                        <ImageCache width={Display.w1(80)} height={Display.w1(80)} borderRadius={Display.w1(80) / 2}
                                    source={api.toSource(chatRoomImage)}/>
                    </View>
                    <View style={[styles.centerView, {marginTop: Display.w1(10)}]}>
                        <TextView style={[{fontSize: 14, color: '#ffffff'}]} numberOfLines={1}>{merchantName}</TextView>
                    </View>
                    <View style={[styles.centerView, {
                        width: Display.w1(160),
                        height: Display.w1(60),
                        borderTopWidth: 0.3,
                        borderBottomWidth: 0.3,
                        borderColor: '#ffffff',
                        marginTop: Display.w1(24)
                    }]}>
                        <TextView style={[{fontSize: 22, color: '#ffffff'}]} numberOfLines={1}>{'直播已结束'}</TextView>
                    </View>
                    <TouchableOpacity onPress={press.onPress(startLive)} style={[styles.centerView, {
                        height: Display.w1(48),
                        width: Display.w1(200),
                        backgroundColor: global_mainColor.mainColor,
                        marginTop: Display.w1(30),
                        borderRadius: 50
                    }]}>
                        <TextView style={[{fontSize: 16, color: '#ffffff'}]}>{'重试'}</TextView>
                    </TouchableOpacity>
                    {/*退出直播间*/}
                    <TouchableOpacity onPress={press.onPress(stopLive)} style={[styles.centerView, {
                        height: Display.w1(48),
                        width: Display.w1(200),
                        backgroundColor: '#cdcdcd',
                        marginTop: Display.w1(30),
                        borderRadius: 50
                    }]}>
                        <TextView style={[{fontSize: 16, color: '#ffffff'}]}>{'退出'}</TextView>
                    </TouchableOpacity>
                </View>
            </ImageBackground>
        );
    }

    render() {
        const { winWidth, winHeight } = this.props;
        return (
            <View style={[styles.absolute, styles.centerView, {
                width: winWidth,
                height: winHeight,
                zIndex: 1,
                backgroundColor: '#ffffff'
            }]}>
                {this.connectionFailsView()}
            </View>

        );
    }
}
export default LiveEndView;

LiveEndView.propTypes = {
    chatroomData:PropTypes.object, // 直播间数据
    infoData:PropTypes.object, // 企业数据
    winWidth:PropTypes.number,
    winHeight:PropTypes.number,
    stopLive:PropTypes.func,
    startLive:PropTypes.func,
}
LiveEndView.defaultProps = {
    chatroomData:null,
    infoData:null,
    winWidth:screenW,
    winHeight:screenH,
    stopLive:null,
    startLive:null,
}
