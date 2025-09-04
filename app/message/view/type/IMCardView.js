import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import Display from "../../../core/Display";
import press from "../../../core/press";
import styles from "../../../core/styles";
import ImageCache from "../../../component/ImageCache";
import TextView from "../../../component/TextView";
import api from "../../../core/api";
import PropTypes from "prop-types";
import MenuPopUpView from "../../component/MenuPopUpView";
import imUtil from "../../util/imUtil";

export default class IMCardView extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {
        };
    }

    onPressDetails = (data) => {
        if (data){
            imUtil.personalBusinessCardDetails(data);
        }
    }

    openQrcode = (data) =>{
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantClerkQrcode", options:{data:data}});
    }

    render() {

        const { data, identity, chatType, othersData, onSelect } = this.props;

        let objData = null;

        try{
            objData = JSON.parse(data.text);
        }catch(e){}

        if (objData == null || objData == undefined){
            return null;
        }

        let mName = "我的名字";
        if(objData && objData.name){
            mName = objData.name;
        }

        let role = "职位";
        if(objData && objData.position){
            role = objData.position;
        }
        let company = "";
        if(objData && objData.merchantName){
            company = objData.merchantName;
        }
        if(company == null || company == undefined || company == ""){
            if(objData && objData.company){
                company = objData.company;
            }
        }

        let addr = "";
        if(objData && objData.addr){
            addr = objData.addr;
        }

        if(objData && objData.merchantAddr){
            if(addr == ""){
                addr = objData.merchantAddr;
            }
        }

        let headimg = require("../../../img/home/user.png");
        if(objData && objData.headimg){
            headimg = api.toSource(objData.headimg);
        }

        let phone = "号码";
        if(objData && objData.phone){
            phone = objData.phone;
        }

        let merchantCode = "";
        if(objData && objData.merchantCode){
            merchantCode = objData.merchantCode;
        }
        let disabled = imUtil.fetchTimeDifference(data && data.timestamp ? data.timestamp : '');
        return(
            <View
                ref={(ref) => { this.clerkView = ref; }}
                activeOpacity={0.9}  style={[styles.line,{
                borderRadius:6,
                borderColor:"#eeeeee",
                backgroundColor:'#fff',
                shadowOffset: {
                    width: 0,
                    height: 1
                },
                shadowColor: "rgba(0, 0, 0, 0.16)",
                shadowRadius: 2,
                shadowOpacity: 1,
                elevation:5,
                marginTop:Display.w1( identity == 'oneself' ? 0 : 5),
                marginRight:Display.w1( identity == 'oneself' ? 10 : 5),
                marginLeft:identity == 'oneself' ? 0 : Display.w1(6),
                width:Display.w1(280),
                height:Display.w1(80),
                marginBottom:Display.w1(10),
                paddingLeft:Display.w1(10),
                paddingRight:Display.w1(10),
            }]}>
                <View style={[styles.line,{width:Display.w1(280) - Display.w1(60),marginTop:Display.w1(16),marginLeft:Display.w1(8)}]}>
                    {
                        objData.headimg ?
                            <ImageCache thumbnailRatio={1.2} width={Display.w1(40)} height={Display.w1(40)} borderRadius={Display.w1(6)} source={headimg} />
                            :<Image style={{tintColor:"#A0A0A0",width:Display.w1(40),height:Display.w1(40),borderRadius:Display.w1(6)}} source={headimg} />
                    }
                    <View style={{height:Display.w1(60), marginLeft:Display.w1(10)}}>
                        <TextView style={{fontSize:14, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={1}>{mName}</TextView>
                        <TextView style={{marginTop:4, fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{role}</TextView>
                        <TextView style={{marginTop:2, fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{company}</TextView>
                    </View>
                </View>
                {
                    merchantCode != "temporary" ?
                        <View style={{marginTop:Display.w1(16)}}>
                            <TouchableOpacity onPress={press.onPress(this.openQrcode,objData)}>
                                <Image source={require("../../../img/icon/Hpqrcode.png")} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                            </TouchableOpacity>
                        </View>:null
                }
            </View>
        );
    }
}
IMCardView.propTypes = {
    data:PropTypes.object,
    identity:PropTypes.string,
    chatType:PropTypes.number,
    othersData:PropTypes.object,
    sessionId:PropTypes.string,
    onSelect:PropTypes.func,
}
IMCardView.defaultProps = {
    data:null,
    identity:'',
    chatType:0,
    othersData:null,
    sessionId:'',
    onSelect:null,
}
