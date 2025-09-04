import React, {Component} from 'react';
import NavView from "../../core/NavView";
import PropTypes from 'prop-types';
import {Dimensions, Image, TouchableOpacity, View} from "react-native";

import api from "../../core/api";
import styles from "../../core/styles";
import Display from "../../core/Display";
import MerchantTypePermission from "../../core/util/MerchantTypePermission";
import TextView from "../../component/TextView";

import Toast from "react-native-root-toast";
import CheckinConstant from "../CheckinConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//入驻页-流程背景图
class CheckinProcessImageBgView extends NavView{

    constructor(props) {
        super(props);

        this.state={
        }
    }

    static defaultProps = {
        checkinType:CheckinConstant.merchant,   //入驻类型
    };

    props : {
        checkinType:PropTypes.string,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    render() {
        var typeStr = '';
        var imageString = 'https://oss.vicpalm.com/static/weclubbing/checkin/img/' + this.props.checkinType + '/flow.png';
        return(
            <View>
                <Image style={{resizeMode:"contain", width:Display.w1(359), height:Display.w1(176)}} source={api.toSource(imageString)}/>
                {/*<TextView style={[styles.absolute, {top:Display.w1(26), left:Display.w1(24), fontSize:22, color:'#fff'}]}>{typeStr}</TextView>*/}
                {
                    api.d.user && MerchantTypePermission.isMerchantCheckIn() ?
                        <View style={[styles.absolute, styles.editLine, {left:Display.w1(34), bottom:Display.w1(6)}]}>
                            <Image style={{resizeMode:"contain", width:Display.w1(16), height:Display.w1(16)}} source={require('../../img/merchant/checkinPass.png')}/>
                            <TextView style={{fontSize:11, color:'#fff', marginLeft:2}}>已完成</TextView>
                        </View>
                        :null
                }
            </View>
        )
    }

}

export default CheckinProcessImageBgView;
