import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Image,
    Linking,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import PropTypes, {any} from "prop-types";
import constant from "../../core/constant";
import api from "../../core/api";
import press from "../../core/press";
import TextView from "../../component/TextView";
import ImageCache from "../../component/ImageCache";
import ArrowRight from "../../component/ArrowRight";
import imUtil from "../util/imUtil";
import Toast
    from "react-native-root-toast";

export default class IMGroupHeadList extends PureComponent {

    constructor(props) {
        super(props);
    }

    openChatImage = (data) => {
        const { groupInfo, lookEachOther } = this.props;
        // if (groupInfo && groupInfo.type && groupInfo.type == 1){
        //     imUtil.personalBusinessCardDetails(data);
        // }

        if (groupInfo.type == 1){
            // if (groupInfo && groupInfo.owner && api.d.user && api.d.user.id && groupInfo.owner == api.d.user.id) {
            //     imUtil.personalBusinessCardDetails(data);
            // }else {
            //     if (lookEachOther != 0) {
            //         imUtil.personalBusinessCardDetails(data);
            //     } else {
            //         if (data.userId && api.d.user && api.d.user.id && data.userId == api.d.user.id){
            //             imUtil.personalBusinessCardDetails(data);
            //         }else {
            //             Toast.show("群主设置了访问权限，无法访问", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            //         }
            //     }
            // }
            imUtil.personalBusinessCardDetails(data);
        }

        // if (data.images && data.images.length > 0) {
        //     DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MediaPageView", options:{list:data.images, index:data.index}});
        // }
    }

    groupHeadListView =(groupMembersList)=> {
        const { groupInfo, addMembers, removeMembers, type, isAdmini } = this.props;
        let listArr = [];
        let images = [];
        groupMembersList.map((item, index) => {
            if (item && item.headimg) {
                images.push(item.headimg);
            }
            let memberName = item && item.name ? item.name : item && item.nickname ? item.nickname : '';
            let view =
                <TouchableOpacity key={'i'+index} onPress={()=>{this.openChatImage(item)}} style={[styles.centerView,{width:constant.WINDOW.width / 5,height:Display.w1(80),marginTop:Display.w1(16)}]}>
                    <View style={[styles.centerView]}>
                        <ImageCache thumbnailRatio={1.2}
                                    width={Display.w1(50)}
                                    height={Display.w1(50)}
                                    borderRadius={Display.w1(6)}
                                    source={item.headimg ? api.toSource(item.headimg) : '' } />
                        <View style={[styles.centerView,{maxWidth:Display.w1(50),marginTop: 6}]}>
                            <TextView style={{color:"#808080", fontSize:11}} numberOfLines={1}>{memberName}</TextView>
                        </View>
                    </View>
                </TouchableOpacity>
            let numbar = 20;
            if (groupInfo && groupInfo.owner && groupInfo.owner == api.d.user.id){
                numbar = 18;
            }
            if (type != 'set') {
                numbar = 1000000;
            }
            if (listArr.length < numbar){
                listArr.push(view);
            }
        });
        let addView =
            <TouchableOpacity key={'addView'} style={[styles.centerView,{
                width:constant.WINDOW.width / 5,
                height:Display.w1(80),
                backgroundColor:'#ffffff',
                marginTop:Display.w1(16)}]} onPress={press.onPress(addMembers)}>
                <Image source={require("../image/im_icon_addmember.png")} style ={{ width:Display.w1(50),height:Display.w1(50),tintColor:'#808080',resizeMode:'contain'}}/>
                <TextView style={{color:"#323232", fontSize:11,marginTop: 4}}>{''}</TextView>
            </TouchableOpacity>
        let removeView =
            <TouchableOpacity key={'removeoView'} style={[styles.centerView,{
                width:constant.WINDOW.width / 5,
                height:Display.w1(80),
                backgroundColor:'#ffffff',
                marginTop:Display.w1(16)}]} onPress={()=>{removeMembers('IMDeleteGroupMembers')}}>
                <Image source={require("../image/icon_reduce_member.png")} style ={{ width:Display.w1(50),height:Display.w1(50),tintColor:'#808080',resizeMode:'contain'}}/>
                <TextView style={{color:"#323232", fontSize:11,marginTop: 4}}>{''}</TextView>
            </TouchableOpacity>
        if ((groupInfo && groupInfo.owner && groupInfo.owner == api.d.user.id) || isAdmini){
            listArr.push(addView);
            listArr.push(removeView);
        }
        return listArr;
    }

    render() {
        const { groupMembersList, callbackCheckMore, type } = this.props;
        return(
            <View style={[{backgroundColor:'#ffffff'}]}>
                <View style={[styles.middle,styles.line,{flexWrap:'wrap',backgroundColor:'#ffffff'}]}>
                    {this.groupHeadListView(groupMembersList)}
                </View>
                {
                    groupMembersList.length >= 20 && type == 'set' ?
                        <TouchableOpacity key={'owner'} style={[styles.centerView,styles.line,{
                            width:constant.WINDOW.width,
                            height:Display.w1(50),
                            backgroundColor:'#ffffff',
                            marginTop:0}]} onPress={()=>{callbackCheckMore('IMCheckMoreGroupMember')}}>
                            <TextView style={{color:"#A0A0A0", fontSize:14}}>{'查看更多群成员'}</TextView>
                            <View style={[styles.marginLeft8]}><ArrowRight width={Display.w1(6)} height={Display.w1(11)}/></View>
                        </TouchableOpacity> : null
                }
            </View>
        );
    }
}
IMGroupHeadList.propTypes = {
    groupMembersList:PropTypes.array,
    groupInfo:PropTypes.object,
    callbackCheckMore:PropTypes.func,
    addMembers:PropTypes.func,
    removeMembers:PropTypes.func,
    type:PropTypes.string,
    lookEachOther:PropTypes.number,
    isAdmini:PropTypes.bool
}
IMGroupHeadList.defaultProps = {
    groupMembersList:[],
    groupInfo:null,
    callbackCheckMore:null,
    addMembers:null,
    removeMembers:null,
    type:'',
    lookEachOther:0,
    isAdmini:false
}
