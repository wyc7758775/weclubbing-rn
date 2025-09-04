import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import React, {PureComponent} from "react";
import styles from "../../../core/styles";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import PropTypes from "prop-types";
import press from "../../../core/press";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class BuyTrafficView extends PureComponent {

    constructor(props) {
        super(props);
    }

    pushBuy = () => {
        DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "MerchantAddServices", options:{defSelectServicesCode:['merchant.public.flow']}});
    }

    render() {
        return (
            <View style={[styles.centerView,{width:screenW}]}>
                <TouchableOpacity onPress={press.onPress(this.pushBuy)} style={[styles.middle,styles.line,{width:Display.w1(343),height:Display.w1(28),borderRadius:14,backgroundColor:'#ffffff',marginTop: 14,paddingLeft: 12,paddingRight: 12}]}>
                    <View style={[styles.line,styles.centerView]}>
                        <Image source={require("../../../img/ground/icon_volume_light.png")} style ={{width:Display.w1(12),height:Display.w1(12)}}/>
                        <TextView numberOfLines={1} style={[styles.center, {fontSize: Display.w1(12), color:global_mainColor.mainColor, marginLeft:4, maxWidth: Display.w1(250) }]}>公域流量功能</TextView>
                    </View>
                    <View style={styles.flex}/>
                    <View>
                        <TextView style={[styles.center, {fontSize: Display.w1(11), marginLeft: Display.w1(15), color:'#37424D'}]}>立即购买</TextView>
                    </View>
                    <Image source={require("../../../img/ground/icon_forward.png")} style ={{width:Display.w1(8),height:Display.w1(8)}}/>
                </TouchableOpacity>
            </View>
        );
    }
}

BuyTrafficView.propTypes = {
    data:PropTypes.object,
}
BuyTrafficView.defaultProps = {
    data:null,
}
