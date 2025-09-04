import React, {PureComponent} from "react";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import {
    Image,
    View
} from "react-native";
import PropTypes, {any} from "prop-types";
import styles from "../../../core/styles";

export default class IMUserNameView extends PureComponent {
    constructor(props) {
        super(props);
    }
    render() {
        const { data, chatType, othersData, checkList, groupMembersDatas, groupAdminsList } = this.props;
        let othersName = '';
        let showGroupOwner = false;
        if (othersData && othersData.owner && data && data.from && othersData.owner == data.from) {
            showGroupOwner = true;
        }
        // 是否是管理员
        let isAdmin = false;
        if (groupAdminsList.length > 0) {
            groupAdminsList.map((item)=>{
                if (data.from == item) {
                    isAdmin = true;
                }
            })
        }
        if (chatType == 0){
            othersName = othersData && othersData.merchantName ? othersData.merchantName : othersData && othersData.nickname ? othersData.nickname : '';
        }else {
            // 用key=userId取昵称
            if (groupMembersDatas && groupMembersDatas[data.from] && groupMembersDatas[data.from] != undefined && groupMembersDatas[data.from].name) {
                othersName = groupMembersDatas[data.from].name;
            }
            // 避免上面的拿不到昵称时，通过名片列表拿
            if (checkList.length > 0 && othersName == ''){
                for (let i = 0; i < checkList.length; i++)  {
                    let carkdata = checkList[i];
                    if (carkdata.userId == data.from) {
                        othersName = carkdata.name ? carkdata.name : carkdata.nickname ? carkdata.nickname : '';
                    }
                }
            }
        }
        return(
            <View style={[styles.line,{maxWidth:Display.w1(210)}]}>
                <TextView style={[{fontSize:12,color:'#808080',maxWidth:Display.w1(170)}]} numberOfLines={2}>{othersName}</TextView>
                {
                    showGroupOwner ?
                        <View style={{marginLeft:4}}>
                            <Image style={{width:Display.w1(36), height:Display.w1(14)}} source={require('../../../message/image/groupOwner.png')}/>
                        </View> : null
                }
                {
                    isAdmin ?
                        <View style={{marginLeft:4}}>
                            <Image style={{width:Display.w1(47), height:Display.w1(14)}} source={require('../../../message/image/Administrator.png')}/>
                        </View> : null
                }
            </View>
        );
    }
}
IMUserNameView.propTypes = {
    data:PropTypes.object,
    identity:PropTypes.string,
    chatType:PropTypes.number,
    othersData:PropTypes.object,
    checkList:PropTypes.array,
    groupMembersDatas:PropTypes.object,
    groupAdminsList:PropTypes.array,
}
IMUserNameView.defaultProps = {
    data:null,
    identity:'',
    chatType:0,
    othersData:null,
    checkList:[],
    groupMembersDatas:null,
    groupAdminsList:[],
}
