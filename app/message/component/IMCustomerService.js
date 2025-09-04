import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    Linking,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import IndustryConstant from "../../industry/IndustryConstant";
import PropTypes from "prop-types";
import press from "../../core/press";
import TextView from "../../component/TextView";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class IMCustomerService extends PureComponent {

    constructor(props) {
        super(props);
    }

    render() {
        const { ClickOnIheService } = this.props;
        let timeDate = new Date();
        let hour =  timeDate.getHours().toString();
        let minute = timeDate.getMinutes().toString();
        if (minute < 10){
            minute = '0'+minute;
        }
        let currentTime = hour + ':' + minute;
        return(
            <TouchableOpacity key={'g'} onPress={press.onPress(ClickOnIheService)}>
                <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(80),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                    <Image style={{width:Display.w1(48),height:Display.w1(48)}} source={require("../../img/huanxinIM/IMKFICON.png")}></Image>
                    <View style={{marginLeft:10,width:Display.w1(160)}}>
                        <View style={[styles.middle,styles.line,{marginTop:Display.w1(3)}]}>
                            <TextView style={[{fontSize:15,color:'#27292b',fontWeight:'700'}]} numberOfLines={1}>{IndustryConstant.Customer_NAME}</TextView>
                            <View style={[styles.centerView,{marginLeft: 5,backgroundColor: '#f1f9ff',borderRadius: 7, paddingLeft:4, paddingRight:4,paddingTop: 1,paddingBottom: 1}]}>
                                <TextView style={[{fontSize:8,color:'#2E6DFF'}]} numberOfLines={1}>{'客服'}</TextView>
                            </View>
                        </View>
                        <TextView style={[{fontSize:13,color:'#858c96',fontWeight:'500',marginTop:6}]} numberOfLines={1}>{'有问题可以咨询我哦!'}</TextView>
                    </View>
                    <View style={styles.flex}></View>
                    <View style={{marginTop:Display.w1(-35)}}>
                        <TextView style={[{fontSize:12,color:'#858c96',marginTop:2}]}>{currentTime}</TextView>
                    </View>

                </View>
                <View style={styles.flex}/>
                <View style={[{height:1,width:screenW,opacity:0.5,backgroundColor:'#EEEEEE',marginLeft:Display.w1(80)}]}></View>
            </TouchableOpacity>
        );
    }
}
IMCustomerService.propTypes = {
    ClickOnIheService:PropTypes.func,
}
IMCustomerService.defaultProps = {
    ClickOnIheService:null,
}
