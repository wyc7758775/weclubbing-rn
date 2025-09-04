import React, {PureComponent} from "react";
import {
    Dimensions,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../../core/styles";
import * as Display from "../../../core/Display";
import ImageCache from "../../../component/ImageCache";
import api from "../../../core/api";
import TextView from "../../../component/TextView";
import PropTypes from "prop-types";
import ShareImView from "./ShareImView";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class ShareImItem extends PureComponent {
    constructor(props) {
        super(props);

        this.state = {
            contentText:''
        };
    }
    render() {
        const { data, showView } = this.props;
        let sessionName = data.merchantName ? data.merchantName : data.nickname ? data.nickname : '';
        let headimg = data.headimg ? data.headimg : '';
        let groupTypeImg = require('../../image/yourCommunityGroup.png');
        let groupType = '';
        if (data.type && data.type == 1){
            groupType = '企业群';
            groupTypeImg = require('../../image/yourCommunityGroup.png');
        } else if (data.type && data.type == 2){
            groupType = '代理群';
            groupTypeImg = require('../../image/agentGroup.png');
        }else if (data.type && data.type == 3){
            groupType = '合伙人群';
            groupTypeImg = require('../../image/partnershipGroup.png');
        }
        return(
            <TouchableOpacity key={'sessionId'+data.userId} onPress={()=>{showView(data)}}>
                <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(80),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                    {
                        data.userId && this.props.kfUserId && this.props.kfUserId == data.userId ?
                            <Image style={{width:Display.w1(40),height:Display.w1(40)}} source={require("../../../img/huanxinIM/IMKFICON.png")}></Image>
                            :
                            <ImageCache width={Display.w1(40)} height={Display.w1(40)} source={api.toSource(headimg)} borderRadius={5}/>
                    }
                    <View style={[styles.line,styles.middle,{marginLeft:10,width:Display.w1(160)}]}>
                        <TextView style={[{fontSize:16,color:'#323232'}]} numberOfLines={1}>{sessionName}</TextView>
                        {
                            data && data.type && data.type == 1 ?
                                <Image source={groupTypeImg} style={[{marginLeft:5,width:data.type && data.type == 3 ? 40 : 32,height:14}]}/> : null
                        }
                        {
                            data.userId && this.props.kfUserId && this.props.kfUserId == data.userId ?
                                <View style={[styles.centerView,{marginLeft: 5,backgroundColor: '#f1f9ff',borderRadius: 7, paddingLeft:4, paddingRight:4,paddingTop: 1,paddingBottom: 1}]}>
                                    <TextView style={[{fontSize:8,color:global_mainColor.mainColor}]} numberOfLines={1}>{'客服'}</TextView>
                                </View> : null
                        }
                    </View>
                </View>
                <View style={styles.flex}/>
                <View style={[styles.bottom,styles.right,{height:0.5,width:screenW,backgroundColor:'#eeeeee',marginLeft:Display.w1(16)}]}></View>
            </TouchableOpacity>
        );
    }

}
ShareImView.propTypes = {
    data:PropTypes.object,
    showView:PropTypes.func,
    kfUserId:PropTypes.string,

}
ShareImView.defaultProps = {
    data:null,
    showView:null,
    kfUserId:'',
}
