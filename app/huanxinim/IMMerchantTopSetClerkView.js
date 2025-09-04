/**
 *
 */
import React from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    Platform,
    NativeModules
} from "react-native";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import util from "../core/util";
import TextView from "../component/TextView";
import Display from "../core/Display";

import * as OpenNativeModule from "../OpenNativeModule";
import ShapeAdd from "../component/ShapeAdd";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";
import GroupsPopUpselected from "../message/component/GroupsPopUpselected";
import imUtil
    from "../message/util/imUtil";

const MessageModules = NativeModules.CalendarManager;

/**
 * 名片列表中-自己企业名片item
 */
class IMMerchantTopSetClerkView extends NavView<{}> {

    constructor(props) {
        super(props);

        this.state = {};

        this.messageHistory = [];
    }


    componentDidMount() {

    }

    componentWillUnmount() {


    }

    componentWillReceiveProps(nextProps: Readonly, nextContext: any): void {

    }

    static defaultProps = {
        data: null,
        staffCount: 0,
        imageArr: [],
        addMerchantClerk: null,
        ClickEventJump: null,
        clerkApplyCount: 0,
    };

    props: {
        data: any,
        imageArr: any,
        staffCount: PropTypes.number,
        clerkApplyCount: PropTypes.number,
        addMerchantClerk: PropTypes.func,
        ClickEventJump: PropTypes.func,
    };

    enterpriseGroup = () => {
        const {data, imageArr} = this.props
        if (data) {
            if (api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) && api.d.user.merchantCode == this.props.data.merchantCode) {
                //util.businessCardGroup(0, data, imageArr, this.setSelectDoctor, this.messageHistory);
                imUtil.pushGroupCard(0, data);
            } else {
                //util.businessCardGroup(1, data, imageArr, this.setSelectDoctor, this.messageHistory);
                imUtil.pushGroupCard(1, data);
            }
            ;
        }
    }

    setSelectDoctor = () => {
        this.getMessageHistory();
    }

    getMessageHistory = () => {

        const {data} = this.props

        if (data && data.groupId && data.groupId != null && data.groupId != undefined) {

            if (Platform.OS === "ios") {

                MessageModules.getsTheMessageHistory(data.groupId, null, '1', 15)
                    .then(events => {
                        if (events) {
                            this.messageHistory = [];
                            for (let i = 0; i < events.length; i++) {
                                let data = events[i];
                                this.messageHistory.push(data);
                            }
                        }
                    }).catch(error => {
                    if (error.code == '201') {

                    }
                });

            } else {

                OpenNativeModule.imGetChatHistory(data.groupId, '', 15, succMsg => {
                    if (succMsg !== 'error') {
                        let arr = succMsg;
                        this.messageHistory = [];
                        for (let i = 0; i < arr.length; i++) {
                            let data = arr[i];
                            this.messageHistory.unshift(data);
                        }
                    }
                }, err => {

                })
            }
        }
    }

    groupsPopupWindow = () => {
        const {data} = this.props
        let groupList = data && data.groupList && data.groupList.length > 0 ? data.groupList : [];
        return (
            <GroupsPopUpselected
                ref={(ref) => {
                    this.groupsPopUpselected = ref
                }}
                groupList={groupList}
                callbackPopUp={(groupId) => {
                    if (groupId && groupId != '') {
                        this.enterpriseGroup(groupId);
                    }
                }}
            />
        );
    }

    render() {

        const {data, staffCount, clerkApplyCount, addMerchantClerk, ClickEventJump} = this.props

        // if (data == null || data == undefined) {
        //     return null;
        // }

        this.getMessageHistory();

        let rightText = '旗下精英' + '(' + staffCount + ')';

        return (
            <View style={{paddingHorizontal: Display.w1(16)}}>
                <TouchableOpacity
                    ref={(ref) => {
                        this.clerkView = ref;
                    }} activeOpacity={0.9} style={[styles.centerView, {
                    borderRadius: Display.w1(12),
                    borderColor: "#eeeeee",
                    backgroundColor: '#fff',
                    // width: Display.w1(346),
                    paddingVertical: Display.w1(16),
                    marginVertical: Display.w1(12),
                    paddingHorizontal: Display.w1(10)
                }]} key={0}>
                    <TouchableOpacity onPress={addMerchantClerk} style={[styles.middle, styles.center]}>
                        <View style={{
                            justifyContent: 'center',
                            alignItems: 'center',
                            top: 0,
                            bottom: 0,
                            left: 0,
                            right: 0
                        }}>
                            <ShapeAdd width={Display.w1(30)} height={Display.w1(30)} stroke='#999999'/>
                        </View>
                        <View style={[{margin: Display.w1(10)}]}>
                            <TextView style={[styles.fontNomal14]}>请设置您的管理名片</TextView>
                        </View>
                    </TouchableOpacity>
                    {
                        data && api.d.user && api.d.user.merchantType !== '365' ?
                            <View style={[styles.line, styles.centerView, {
                                height: Display.w1(20),
                                width: Display.w1(346)
                            }]}>
                                <TouchableOpacity onPress={ClickEventJump}
                                                  style={[styles.line, styles.middle, styles.center, styles.flex]}>
                                    <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                                           source={require("../img/card/icon_employees.png")}></Image>
                                    <View style={{width: Display.w1(6)}}></View>
                                    <TextView style={[styles.fontNomal16]}>{rightText}</TextView>
                                    {
                                        clerkApplyCount > 0 ?
                                            <View style={[{
                                                width: Display.w1(8),
                                                height: Display.w1(8),
                                                borderRadius: 4,
                                                backgroundColor: '#FF0000',
                                                marginLeft: Display.w1(5)
                                            }]}/>
                                            : null
                                    }
                                </TouchableOpacity>
                                <View style={{backgroundColor: "#eeeeee", width: 1, height: Display.w1(14)}}></View>
                                <TouchableOpacity onPress={() => {
                                    this.enterpriseGroup()
                                }} style={[styles.line, styles.middle, styles.center, styles.flex]}>
                                    <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                                           source={require("../img/card/icon_swarms.png")}></Image>
                                    <View style={{width: Display.w1(6)}}></View>
                                    <TextView style={[styles.fontNomal16]}>企业群</TextView>
                                </TouchableOpacity>
                            </View> : null
                    }
                </TouchableOpacity>
            </View>
        );
    }
}

export default IMMerchantTopSetClerkView;
