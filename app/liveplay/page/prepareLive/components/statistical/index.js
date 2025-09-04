import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import React, {PureComponent} from "react";
import liveApi from "../../../../service";
import styles from "../../../../../core/styles";
import Display from "../../../../../core/Display";
import TextView from "../../../../../component/TextView";
import PropTypes from "prop-types";
import liveUtil
    from "../../../../liveUtil";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class LiveStatistical extends PureComponent {

    constructor(props) {
        super(props);
        this.state = {
            inviteStatus:true,
        }

    }

    componentDidMount() {}

    JumpAccount =()=>{
        const { roomDetailsData } = this.props;
        DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "WalletSettlementWaitingBill", options:{chatroomData:roomDetailsData}});
    }

    openRules = () => {
        // 购买时长
        DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "MerchantAddServices", options:{defSelectServicesCode:['merchant.live.time']}});
    }

    render() {
        const { roomDetailsData, merchantData } = this.props;
        let remaining = '';
        if (roomDetailsData) {
            remaining = liveUtil.remainingTimeBroadcastRoom(roomDetailsData)
        }
        return (
            <View style={[{width: screenW, paddingLeft: Display.w1(32), paddingRight: Display.w1(32), marginTop: Display.w1(56)}]}>
                <View style={[{backgroundColor:'#515151', borderRadius: Display.w1(16)}]}>
                    {
                        remaining != '' ?
                            <View style={[styles.line, styles.middle, {height: Display.w1(72), backgroundColor:'#515151', borderRadius: Display.w1(16), padding: Display.w1(28)}]}>
                                <Image source={require("../../image/icon＿liuliang.png")} style={{width: Display.w1(16), height: Display.w1(16)}}/>
                                <TextView style={[{fontSize: 14, color: '#ffffff', marginLeft: 8}]}>剩余时长</TextView>
                                <TextView style={[{fontSize: 14, color: '#ffffff', marginLeft: 12}]}>{remaining}</TextView>
                                <View style={styles.flex}/>
                                <TouchableOpacity style={[styles.centerView, {width: Display.w1(56), height: Display.w1(24), borderRadius: Display.w1(12), backgroundColor:'#9f9f9f'}]} onPress={()=>{this.openRules()}}>
                                    <TextView style={[{fontSize: 12, color: '#ffffff'}]}>充值</TextView>
                                </TouchableOpacity>
                            </View> : null
                    }
                    {/*<View style={[{backgroundColor: '#707070', width:Display.w1(256), height: 1, marginLeft: Display.w1(28), marginRight: Display.w1(28)}]}/>*/}
                    {/*<View style={[styles.flex, styles.line, styles.middle, {height: Display.w1(72), backgroundColor:'#515151', borderRadius: Display.w1(16), padding: Display.w1(28)}]}>*/}
                    {/*    <Image source={require("../../image/icon＿gift.png")} style={{width: Display.w1(16), height: Display.w1(16)}}/>*/}
                    {/*    <TextView style={[{fontSize: 14, color: '#ffffff', marginLeft: 8}]}>红包总数</TextView>*/}
                    {/*    <TextView style={[{fontSize: 14, color: '#ffffff', marginLeft: 12}]}>￥9999</TextView>*/}
                    {/*    <View style={styles.flex}/>*/}
                    {/*    <TouchableOpacity style={[styles.centerView, {width: Display.w1(56), height: Display.w1(24), borderRadius: Display.w1(12), backgroundColor:'#9f9f9f'}]} onPress={()=>{this.JumpAccount()}}>*/}
                    {/*        <TextView style={[{fontSize: 12, color: '#ffffff'}]}>详情</TextView>*/}
                    {/*    </TouchableOpacity>*/}
                    {/*</View>*/}
                </View>
            </View>
        );
    }
}

LiveStatistical.propTypes = {
    roomDetailsData: PropTypes.object,
    merchantData: PropTypes.object,
}

LiveStatistical.defaultProps = {
    roomDetailsData: null,
    merchantData: null,
}
