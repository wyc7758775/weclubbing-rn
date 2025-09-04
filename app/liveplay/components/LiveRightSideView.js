import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import React, {PureComponent} from "react";
import PropTypes from "prop-types";
import press from "../../core/press";
import styles from "../../core/styles";
import api from "../../core/api";
import Orientation from "react-native-orientation";
import Toast from "react-native-root-toast";
import liveApi
    from "../service";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class LiveRightSideView extends PureComponent {

    constructor(props) {
        super(props);
        this.state = {
            inviteStatus:true,
        }

    }

    componentDidMount() {
    }

    requestStatus = () =>{
        const { infodata } = this.props;
        let code = infodata && infodata.code ? infodata.code : '';
        let params = {
            merchantCode: code ? code : '',
            type:'liveApplyClerk',
            code:'live.apply.clerk'
        }
        liveApi.bizMerchantConfigValueGet(params,(status, resultCode, message, data) => {
            if (data && data.value){
                let invitevalue = parseInt(data.value);
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: "MerchantClertApply",
                    options:{
                        data: infodata,
                        bNeedAudit: true,
                        parentUserId: invitevalue == 1 ? infodata.userId : null,
                    }
                });
                // if (parseInt(data.value) == 1) {
                //     this.setState({inviteStatus:false});
                // }else {
                //     this.setState({inviteStatus:true});
                // }
            }
        });
    }

    render() {
        const { winWidth, winHeight, curOrt, onPressFolder, staff, infodata, staffApply, btnShareLiveRoom, clickMore, lockToPortrait } = this.props;
        if (infodata == null || infodata == undefined){
            return null;
        }
        let agentName = '成为合伙人';
        if (infodata) {
            // if (staff >= 0) {
            //     if (staffApply >= 0) {
            //         agentName = '已是合伙人';
            //     } else {
            //         agentName = '合伙人审核中';
            //     }
            // }
            // 小福说用 staffApply就行
            // if (staffApply >= 0) {
            //     agentName = '已是合伙人';
            // } else {
            //     agentName = '合伙人审核中';
            // }
        }
        if(staffApply != -1){
            // 小福说用 staffApply就行
            if (staffApply >= 0) {
                agentName = '已是合伙人';
            } else {
                agentName = '合伙人审核中';
            }
        }
        return (
            <View style={[styles.absolute, {
                right: 5,
                bottom: curOrt == 'PORTRAIT' ? (screenH > 800 && Platform.OS === 'ios' ? 110 : 100) : winHeight / 2 - 40,
                zIndex: 2
            }]}>
                {
                    curOrt == 'PORTRAIT' ?
                        <View style={[styles.middle]}>
                            {
                                infodata && infodata.merchantType && infodata.merchantType != '365' ?
                                    <TouchableOpacity style={[styles.centerView, {marginTop: Display.w1(12)}]}
                                                      onPress={onPressFolder}>
                                        <Image source={require("../../img/huanxinIM/icon_paper.png")}
                                               style={{width: Display.w1(36), height: Display.w1(36)}}/>
                                        <TextView style={[{fontSize: 12, color: '#ffffff', marginTop: 5}]}
                                                  numberOfLines={1}>资料库</TextView>
                                    </TouchableOpacity> : null
                            }
                            {
                                infodata && infodata.merchantType && infodata.merchantType != '365' ?
                                    <TouchableOpacity style={[styles.centerView, {marginTop: Display.w1(12)}]}
                                                      onPress={press.onPress(() => {
                                                          if (staff < 0 && infodata) {
                                                              if (api.d.user) {
                                                                  this.requestStatus();
                                                              } else {
                                                                  DeviceEventEmitter.emit('NavView', {
                                                                      func: 'navigate',
                                                                      name: "Login",

                                                                  });
                                                              }
                                                              lockToPortrait();
                                                          } else {
                                                              if (staffApply < 0) {
                                                                  Toast.show("你申请的合伙人审核中", {
                                                                      duration: Toast.durations.SHORT,
                                                                      position: Toast.positions.CENTER
                                                                  });
                                                              } else {
                                                                  Toast.show("你已经是合伙人了", {
                                                                      duration: Toast.durations.SHORT,
                                                                      position: Toast.positions.CENTER
                                                                  });
                                                              }

                                                          }
                                                      })}>
                                        <Image source={require("../../img/huanxinIM/icon_yewuyuan.png")}
                                               style={{width: Display.w1(36), height: Display.w1(36)}}/>
                                        <TextView style={[{fontSize: 12, color: '#ffffff', marginTop: 5}]}
                                                  numberOfLines={1}>{agentName}</TextView>
                                    </TouchableOpacity> : null
                            }
                            {/*分享直播间*/}
                            <TouchableOpacity style={[styles.centerView, {marginTop: Display.w1(12)}]}
                                              onPress={btnShareLiveRoom}>
                                <Image source={require("../../img/huanxinIM/icon-share.png")}
                                       style={{width: Display.w1(36), height: Display.w1(36)}}/>
                                <TextView style={[{fontSize: 12, color: '#ffffff', marginTop: 5}]}
                                          numberOfLines={1}>{'分享'}</TextView>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={clickMore}
                                              style={[styles.centerView, {
                                                  width: Display.w1(50),
                                                  marginTop: 10
                                              }]}>
                                <Image source={require("../../img/huanxinIM/icon-more.png")} style={{
                                    resizeMode: "contain",
                                    width: Display.w1(36),
                                    height: Display.w1(36)
                                }}/>
                                <TextView style={[{fontSize: 10, color: '#ffffff', marginTop: 4}]}
                                          numberOfLines={1}>{'更多'}</TextView>
                            </TouchableOpacity>
                        </View>
                        :
                        <View
                            style={[styles.middle, {marginRight: Platform.OS === "ios" && winWidth > 800 ? 50 : 16}]}>
                            {/*分享直播间*/}
                            <TouchableOpacity style={[styles.centerView, {marginTop: Display.w1(12)}]}
                                              onPress={btnShareLiveRoom}>
                                <Image source={require("../../img/huanxinIM/icon-share-grey.png")}
                                       style={{width: Display.w1(36), height: Display.w1(36)}}/>
                            </TouchableOpacity>
                            {
                                staff < 0 && infodata ?
                                    <TouchableOpacity
                                        style={[styles.centerView, {marginTop: Display.w1(12)}]}
                                        onPress={press.onPress(() => {
                                            if (api.d.user) {
                                                DeviceEventEmitter.emit('NavView', {
                                                    func: 'navigate',
                                                    name: "MerchantClertApply",
                                                    options:{
                                                        data: infodata,
                                                        bNeedAudit: true,
                                                        parentUserId: infodata.userId
                                                    }
                                                });
                                            } else {
                                                DeviceEventEmitter.emit('NavView', {
                                                    func: 'navigate',
                                                    name: "Login"
                                                });
                                            }
                                            lockToPortrait();
                                        })}>
                                        <Image source={require("../../img/huanxinIM/icon_yewuyuan_grey.png")}
                                               style={{width: Display.w1(36), height: Display.w1(36)}}/>
                                    </TouchableOpacity> : null
                            }
                        </View>
                }

            </View>
        );
    }
}
LiveRightSideView.propTypes = {
    winWidth:PropTypes.number,
    winHeight:PropTypes.number,
    curOrt:PropTypes.string,
    onPressFolder:PropTypes.func,
    staff:PropTypes.number,
    staffApply:PropTypes.number,
    infodata:PropTypes.object,
    btnShareLiveRoom:PropTypes.func,
    clickMore:PropTypes.func,
    lockToPortrait:PropTypes.func,
}
LiveRightSideView.defaultProps = {
    winWidth: screenW,
    winHeight: screenH,
    curOrt:'PORTRAIT', //默认竖屏 LANDSCAPE：横屏
    onPressFolder:null,
    staff: -1,
    staffApply: -1,
    infodata:null,
    btnShareLiveRoom:null,
    clickMore:null,
    lockToPortrait:null,
}
