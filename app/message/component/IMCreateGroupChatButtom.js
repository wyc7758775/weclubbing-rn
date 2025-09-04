import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    Linking,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import PropTypes, {any} from "prop-types";
import press from "../../core/press";
import api from "../../core/api";
import constant from "../../core/constant";
import TextView from "../../component/TextView";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class IMCreateGroupChatButtom extends PureComponent {

    constructor(props) {
        super(props);
    }

    render() {
        const { slectedAll, itemSlected, sessionInfo, selectedText, openSelectAll, createGroup, title, peopleNumber, showPeopleNumber } = this.props;
        let showPeople = true;
        if (showPeopleNumber) {
            showPeople = false;
        }
        return(
            <View style={{width:constant.WINDOW.width,height:Display.w1(screenH > 800 && Platform.OS === "ios"  ? 84 : 64),backgroundColor:'#ffffff'}}>
                <View style={[styles.middle,styles.line,{width:constant.WINDOW.width,height:Display.w1(64),borderTopWidth: 1,borderTopColor:'#f4f4f4'}]}>
                    <TouchableOpacity style={[styles.line,styles.centerView,{width:Display.w1(60),height:Display.w1(64),marginLeft:Display.w1(12)}]} onPress={press.onPress(openSelectAll)}>
                        {
                            slectedAll ?
                                <Image source={require('../../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                                :
                                <Image source={require('../../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                        }
                        <TextView style={[styles.fontTitle14,{color:'#323232',marginLeft: 5,marginTop: 2.5}]}>{selectedText}</TextView>
                    </TouchableOpacity>
                    <View style={[styles.centerView,{wheight:Display.w1(64),marginLeft:Display.w1(12)}]}>
                        <TextView style={[styles.fontTitle14,{color:'#27292B'}]}>{'共计' + peopleNumber + '人'}</TextView>
                    </View>
                    <View style={styles.flex}/>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(160),height:Display.w1(44),backgroundColor: slectedAll || itemSlected ? global_mainColor.mainColor : '#b3c8ff',marginRight:Display.w1(12),borderRadius:Display.w1(22)}]} onPress={press.onPress(createGroup)}>
                        <TextView style={[styles.fontTitle15,{color:'#ffffff'}]}>{title}</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }
}

IMCreateGroupChatButtom.propTypes = {
    title:'创建群聊',
    peopleNumber: PropTypes.number,
    slectedAll: PropTypes.bool,
    itemSlected: PropTypes.bool,
    selectedText: PropTypes.string,
    openSelectAll: PropTypes.func,
    createGroup: PropTypes.func,
}

IMCreateGroupChatButtom.defaultProps = {
    title:'邀请成员',
    peopleNumber: 0,
    slectedAll: false,
    itemSlected: false,
    selectedText: '全选',
    openSelectAll: null,
    createGroup: null,
}
