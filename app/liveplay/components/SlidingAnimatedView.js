import React, {Component} from 'react';
import PropTypes, {any} from 'prop-types';
import {
    View,
    Dimensions,
    Image,
    Animated
} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import Loading from "../../component/multiview/Loading";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class SlidingAnimatedView extends Component<{}> {

    constructor(props) {
        super(props);
    }

    render() {
        const { winWidth, winHeight, viewType, pan, refreshLive, liveLoding } = this.props;
        return (
            <View
                style={[{
                    width: winWidth,
                    height: winHeight,
                }]}
            >
                {
                    liveLoding ?
                        <Loading key="content_loading"
                                 borderRadius={5}
                                 indicatorColor={'#fff'}
                                 containerBgColor={'#fff'}
                                 backColor={'#191919'}
                                 loadingHint={'正在为您跳转...'}
                        />
                        :
                        <View style={[styles.absolute, styles.centerView,viewType == 'un' ? {
                            width: winWidth,
                            height: 60,
                            bottom: 0
                        }:{
                            width: winWidth,
                            height: 60,
                        }]}>
                            {
                                viewType == 'un' ?
                                    <View style={[styles.centerView]}>
                                        <TextView style={{color: global_mainColor.mainColor, fontSize: 16}} numberOfLines={2}>
                                            {'下滑看看别的直播间'}
                                        </TextView>
                                        <Image source={require('../../img/huanxinIM/live_xiahua.png')} style={{
                                            resizeMode: 'contain',
                                            width: Display.w1(13),
                                            height: Display.w1(12),
                                            marginTop: Display.w1(10)
                                        }}></Image>
                                    </View>
                                    :
                                    <View style={[styles.centerView]}>
                                        <View>
                                            <Image source={require('../../img/huanxinIM/live_shanghua.png')} style={{
                                                resizeMode: 'contain',
                                                width: Display.w1(13),
                                                height: Display.w1(12)
                                            }}></Image>
                                        </View>
                                        <TextView style={{color: global_mainColor.mainColor, fontSize: 16, marginTop: Display.w1(10)}} numberOfLines={2}>
                                            {'上滑看看别的直播间'}
                                        </TextView>
                                    </View>
                            }
                        </View>
                }
            </View>
        );
    }
}
export default SlidingAnimatedView;

SlidingAnimatedView.propTypes = {
    winWidth:PropTypes.number,
    winHeight:PropTypes.number,
    viewType:PropTypes.string,
    pan:any,
    refreshLive:PropTypes.bool,
    liveLoding:PropTypes.bool,
}
SlidingAnimatedView.defaultProps = {
    winWidth:screenW,
    winHeight:screenH,
    viewType:'',
    pan:new Animated.ValueXY(),
    refreshLive:false,
    liveLoding:false,
}
