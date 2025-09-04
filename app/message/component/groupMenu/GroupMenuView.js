import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    Modal,
    NativeModules,
    Platform,
    StatusBar,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../../core/styles";
import PropTypes from "prop-types";
import Display from "../../../core/Display";
import util from "../../../core/util";
import constant from "../../../core/constant";
import TextView from "../../../component/TextView";
import imUtil
    from "../../util/imUtil";

const { StatusBarManager } = NativeModules;
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class GroupMenuView extends PureComponent {

    constructor(props) {
        super(props);
    }

    render() {
        const { cancelShow, visible } = this.props;
        let topHeight = imUtil.navigationBarHeight();
        return (
            <TouchableOpacity style={[styles.absolute, {marginTop: topHeight}]} onPress={()=>{ cancelShow && cancelShow(); }}>
                <View style={[{width: screenW, height: screenH, backgroundColor:"rgba(47,47,47,0.78)"}]}>
                    <TouchableOpacity style={[styles.absolute,styles.bottom,styles.center,{width:constant.WINDOW.width, maxHeight:Display.w1(140), marginTop:Display.w1(8), marginRight:16}]} onPress={()=>{ cancelShow && cancelShow(); }}>
                        <View style={[styles.middle,{width:Display.w1(140),maxHeight:Display.w1(96),marginRight:5,
                            borderRadius:6,
                            backgroundColor:'#fff',
                            shadowColor: "rgba(0, 0, 0, 0.16)",
                            shadowOffset: {
                                width: 0,
                                height: 1
                            },
                            shadowRadius: 2,
                            shadowOpacity: 1,
                            elevation:5}]}>
                            <TouchableOpacity style={[styles.middle, styles.line, {width: Display.w1(140), height: Display.w1(96) / 2}]} onPress={()=>{
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'IMCreateGroup', options:{}});
                            }}>
                                <Image source={require("../../../message/image/icon_enterprise.png")} style ={{ width: Display.w1(17), height: Display.w1(16), marginLeft: Display.w1(15)}}/>
                                <TextView style={[styles.fontTitle12, {marginLeft: Display.w1(15), marginTop: Display.w1(4)}]}>{'增加群聊'}</TextView>
                            </TouchableOpacity>
                            <View style={{width:Display.w1(100), height:0.5, backgroundColor:'#EEEEEE'}}></View>
                            <TouchableOpacity style={[styles.middle, styles.line, {width: Display.w1(140), height: Display.w1(96) / 2}]} onPress={()=>{
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'IMinvitationBranch', options:{}});
                            }}>
                                <Image source={require("../../../message/image/icon_team.png")} style ={{ width: Display.w1(15), height: Display.w1(16), marginLeft: Display.w1(15)}}/>
                                <TextView style={[styles.fontTitle12, {marginLeft: Display.w1(15)}]}>{'邀请分店加入'}</TextView>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    }
}

GroupMenuView.propTypes = {
    source: PropTypes.object,
    visible: PropTypes.bool,
    cancelShow: PropTypes.func,
}
GroupMenuView.defaultProps = {
    source: null,
    cancelShow: null,
    visible: null,
}
