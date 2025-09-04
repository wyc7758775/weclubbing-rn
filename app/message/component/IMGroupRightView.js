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
import press from "../../core/press";
import api from "../../core/api";

export default class IMGroupRightView extends PureComponent {

    constructor(props) {
        super(props);
    }

    gotoGroupSet  = () => {
        const { groupId, MerchantData, checkList, imageArr, navigationKey, groupMembersList, refreshMemberList, lookEachOther } = this.props;
        let tempNumObj = {peopleNumber: this.props.peopleNumber}
        api.HuanXinImGroupInfo(groupId, (status, resultCode, message, data) => {
            if (data) {
                if (data.type == 1 || data.type == 3) {
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"IMGroupChatSettings", 
                    options:{groupData:data,go_back_key:navigationKey,MerchantData:MerchantData,checkListArr:checkList,imageArr:imageArr,groupMembersList:groupMembersList,refreshMemberList:refreshMemberList,lookEachOther:lookEachOther, ...tempNumObj}});
                }else if (data.type == 2) {
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"AgentGroupChatSettings", options:{groupData:data,go_back_key:navigationKey,MerchantData:MerchantData,groupHeadList:groupMembersList,refreshMemberList:refreshMemberList,  ...tempNumObj}});
                }
            }
        });
    }

    gotoOneSelfCard  = () => {
        const { oneselfCardData } = this.props;
        // if(oneselfCardData){
        //     DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantClertDetail", options:{data:oneselfCardData,isMine:true}});
        // }
    }

    render() {
        const { groupType, sessionInfo, onPressMenu } = this.props;
        let owner = '';
        owner = sessionInfo && sessionInfo.owner ? sessionInfo.owner : '';
        let userId = api.d.user && api.d.user.id ? api.d.user.id : 'id'
        return(
            <View style={[styles.middle,styles.line]}>
                {/*<View>*/}
                {/*    {*/}
                {/*        groupType == 1 && owner == userId ?*/}
                {/*            <TouchableOpacity style={[styles.line, styles.middle, styles.right, {width: Display.w1(40), height: Display.w1(40)}]} onPress={press.onPress(onPressMenu)}>*/}
                {/*                <Image source={require("../../message/image/icon_add.png")} style ={{ width: Display.w1(16), height: Display.w1(16), marginRight: 4}}/>*/}
                {/*            </TouchableOpacity> : null*/}
                {/*    }*/}
                {/*</View>*/}
                <TouchableOpacity style={[styles.centerView, {marginRight:Display.w1(16), width:40, height:Display.w1(40)}]} onPress={press.onPress(this.gotoGroupSet)}>
                    <View style={{marginLeft: 4}}>
                        <Image source={require("../../img/huanxinIM/IMGroupChatSet.png")} style ={{width:25,height:Display.w1(25)}}/>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }
}
IMGroupRightView.propTypes = {
    groupId: PropTypes.string,
    groupType: PropTypes.number,
    oneselfCardData: PropTypes.object,
    MerchantData: PropTypes.object,
    checkList: PropTypes.array,
    imageArr: PropTypes.array,
    groupMembersList: PropTypes.array,
    navigationKey: any,
    refreshMemberList: PropTypes.func,
    sessionInfo: PropTypes.object,
    onPressMenu: PropTypes.func,
    lookEachOther: PropTypes.number,
}
IMGroupRightView.defaultProps = {
    groupId: '',
    groupType: 0,
    oneselfCardData: null,
    MerchantData: null,
    checkList: [],
    imageArr: [],
    groupMembersList: [],
    navigationKey: null,
    refreshMemberList: null,
    sessionInfo: null,
    onPressMenu: null,
    lookEachOther : 0,
}
