import React, {PureComponent} from "react";
import PropTypes from "prop-types";
import {
    AppState,
    DeviceEventEmitter,
    Dimensions,
    Image,
    NativeModules,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../../../core/styles";
import api from "../../../../core/api";
import * as Display from "../../../../core/Display";
import TextView from "../../../../component/TextView";
import RedBadge from "../../../../component/RedBadge";
import MainIMMessageMgr from "../../../../noticemessege/MainIMMessageMgr";
import MerchantTypePermission from "../../../../core/util/MerchantTypePermission";

import {connect} from "react-redux";
import constant from "../../../../core/constant";
const MessageModules = NativeModules.CalendarManager;
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
class IMSessionHeader extends PureComponent {

    constructor(props) {
        super(props);

        var permissionsCount = MainIMMessageMgr.getPermissonMessageCount();
        var systemCount = MainIMMessageMgr.getSystemMessageCount();
        var radarCount = MainIMMessageMgr.getRadarMessageCount();
        var applyCount = MainIMMessageMgr.getGroupApplyCount();

        this.state = {
            permissionsCount:permissionsCount,
            systemCount:systemCount,
            radarCount:radarCount,
            applyCount:applyCount,
        };
    }

    componentDidMount() {
        //推送系统消息未读
        this.pushMsgSystemUnread = DeviceEventEmitter.addListener('msgCenter_unread_msgSystemUnread', (e)=>{
            if(e != null && e != undefined){
                this.setState({systemCount:e});
            }
        });
        //推送权限消息未读
        this.pushMsgPermissonUnread = DeviceEventEmitter.addListener('msgCenter_unread_msgPermissonUnread', (e)=>{
            // console.warn('permissionsCount:'+e);
            if(e != null && e != undefined){
                this.setState({permissionsCount:e});
            }
        });

        //雷达消息未读
        this.msgCollectUnread = DeviceEventEmitter.addListener('msgCenter_unread_msgCollectMsgUnread', (e)=>{
            if(e != null && e != undefined){
                this.setState({radarCount:e});
            }
        });

        //群审核通知未读
        this.groupApplyCountListener = DeviceEventEmitter.addListener('msgCenter_unread_msgGroupApplyCount', (e)=>{
            if(e != null && e != undefined){
                this.setState({applyCount:e});
            }
        });
    }

    componentWillUnmount(){
        try{
            this.pushMsgPermissonUnread && this.pushMsgPermissonUnread.remove();
            this.pushMsgSystemUnread && this.pushMsgSystemUnread.remove();
            this.msgCollectUnread && this.msgCollectUnread.remove();
            this.groupApplyCountListener && this.groupApplyCountListener.remove();
        }catch (e) {}
    }

    render() {
        const { permissionsCount, systemCount, radarCount, applyCount } = this.state;
        const { switchModeReducer } = this.props;
        if(!switchModeReducer){
            return null;
        }
        let BUSINESS = false;
        if(switchModeReducer && switchModeReducer == constant.BUSINESS){
            BUSINESS = true;
        }
        return(
            <View style={styles.container}>
                {
                    BUSINESS ?
                        <View>

                            <TouchableOpacity key={'r'} onPress={()=>{
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MessageService", options:{permission:0}});
                            }}>
                                <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(80),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                                    <View style={[styles.center,{width:Display.w1(50),height:Display.w1(80)}]}>
                                        <Image style={{width:Display.w1(40),height:Display.w1(40)}} source={require("../../../image/system_informs.png")}></Image>
                                    </View>
                                    <View style={{marginLeft:4,width:Display.w1(160),height:Display.w1(40)}}>
                                        <View style={[styles.center,{width:Display.w1(160),height:Display.w1(20)}]}>
                                            <TextView style={[{fontSize:16,color:'#27292B',fontWeight:'700'}]} numberOfLines={1}>系统通知</TextView>
                                        </View>
                                        <View style={[styles.right, {width:Display.w1(160),height:Display.w1(20)}]}>
                                            <TextView style={[{fontSize:13,color:'#858C96'}]} numberOfLines={1}>{'您有'+systemCount+'条未读消息'}</TextView>
                                        </View>
                                    </View>
                                    <View style={styles.flex}></View>
                                    {/*未读数改为红点显示*/}
                                    {
                                        systemCount !== 0 ?
                                            <RedBadge type={'number'} count={systemCount} propsStyles={{position: 'relative'}}/>
                                            :null
                                    }
                                </View>
                                <View style={styles.flex}/>
                                <View style={[{height:1,width:screenW,opacity:0.5,backgroundColor:'#EEEEEE',marginLeft:Display.w1(72)}]}></View>
                            </TouchableOpacity>

                            <View>
                                {
                                    api.d.user && api.d.user.merchantPermissions && api.d.user.merchantPermissions > 0 ?
                                        <TouchableOpacity key={'k'} onPress={()=>{
                                            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MessageService", options:{permission:1}});
                                        }}>
                                            <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(80),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                                                <View style={[styles.center,{width:Display.w1(50),height:Display.w1(80)}]}>
                                                    <Image style={{width:Display.w1(40),height:Display.w1(40)}} source={require("../../../../img/huanxinIM/IMPermissionNotice.png")}></Image>
                                                </View>
                                                <View style={{marginLeft:4,width:Display.w1(160),height:Display.w1(40)}}>
                                                    <View style={[styles.center,{width:Display.w1(160),height:Display.w1(20)}]}>
                                                        <TextView style={[{fontSize:16,color:'#27292B',fontWeight:'700'}]} numberOfLines={1}>权限消息通知</TextView>
                                                    </View>
                                                    <View style={[styles.right, {width:Display.w1(160),height:Display.w1(20)}]}>
                                                        <TextView style={[{fontSize:13,color:'#858C96'}]} numberOfLines={1}>{'您有'+permissionsCount+'条未读消息'}</TextView>
                                                    </View>
                                                </View>
                                                <View style={styles.flex}></View>
                                                {
                                                    permissionsCount > 0 ?
                                                        <RedBadge type={'number'} count={permissionsCount} propsStyles={{position: 'relative'}}/> : null
                                                }
                                            </View>
                                            <View style={styles.flex}/>
                                            <View style={[{height:1,width:screenW,opacity:0.5,backgroundColor:'#EEEEEE',marginLeft:Display.w1(72)}]}></View>
                                        </TouchableOpacity> : null
                                }
                            </View>

                            <TouchableOpacity key={'d'} onPress={()=>{
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"RadarMessage", options:{permission:2}});
                            }}>
                                <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(80),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                                    <View style={[styles.center,{width:Display.w1(50),height:Display.w1(80)}]}>
                                        <Image style={{width:Display.w1(40),height:Display.w1(40)}} source={require("../../../image/icon_radar_full01.png")}></Image>
                                    </View>
                                    <View style={{marginLeft:4,width:Display.w1(160),height:Display.w1(40)}}>
                                        <View style={[styles.center,{width:Display.w1(160),height:Display.w1(20)}]}>
                                            <TextView style={[{fontSize:16,color:'#27292B',fontWeight:'700'}]} numberOfLines={1}>雷达通知</TextView>
                                        </View>
                                        <View style={[styles.right, {width:Display.w1(160),height:Display.w1(20)}]}>
                                            <TextView style={[{fontSize:13,color:'#858C96'}]} numberOfLines={1}>{'您有'+radarCount+'条未读消息'}</TextView>
                                        </View>
                                    </View>
                                    <View style={styles.flex}></View>
                                    {
                                        radarCount > 0 ?
                                            <RedBadge type={'number'} count={radarCount} propsStyles={{position: 'relative'}}/> : null
                                    }
                                </View>
                                <View style={styles.flex}/>
                                <View style={[{height:1,width:screenW,opacity:0.5,backgroundColor:'#EEEEEE',marginLeft:Display.w1(72)}]}></View>
                            </TouchableOpacity>
                            {
                                MerchantTypePermission.hasGroupApplyPermission() ?
                                    <TouchableOpacity key={'l'} onPress={()=>{
                                        if (api.d.user && api.d.user.merchantCode) {
                                            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"IMGroupApply",options:{merchantCode:api.d.user.merchantCode}}); // IMAuditToList IMGroupApply
                                        }
                                    }}>
                                        <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(80),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                                            <Image style={{width:Display.w1(40),height:Display.w1(40)}} source={require("../../../image/icon_GroupApply.png")}></Image>
                                            <View style={[{marginLeft:14,width:Display.w1(160),height:Display.w1(40)}]}>
                                                <View style={[styles.center, {width:Display.w1(160),height:Display.w1(20)}]}>
                                                    <TextView style={[{fontSize:16,color:'#27292B',fontWeight:'700'}]} numberOfLines={1}>审核通知</TextView>
                                                </View>
                                                <View style={[styles.right, {width:Display.w1(230),height:Display.w1(20)}]}>
                                                    <TextView style={[{fontSize:13,color:'#858C96'}]} numberOfLines={1}>有{applyCount}位新成员加入，去审核</TextView>
                                                </View>
                                            </View>
                                            <View style={styles.flex}></View>
                                            {
                                                applyCount > 0 ?
                                                    <RedBadge type={'number'} count={applyCount} propsStyles={{position: 'relative'}}/> : null
                                            }
                                        </View>
                                        <View style={[{height:1,width:screenW,opacity:0.5,backgroundColor:'#EEEEEE',marginLeft:Display.w1(72)}]}></View>
                                    </TouchableOpacity>
                                    :null
                            }

                            <TouchableOpacity key={'l'} onPress={()=>{
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"IMMyGroupList"});
                            }}>
                                <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(80),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                                    <Image style={{width:Display.w1(40),height:Display.w1(40)}} source={require("../../../image/session_chatIcon.png")}></Image>
                                    <View style={[{marginLeft:14,width:Display.w1(160),height:Display.w1(40)}]}>
                                        <View style={[styles.center, {width:Display.w1(160),height:Display.w1(20)}]}>
                                            <TextView style={[{fontSize:16,color:'#27292B',fontWeight:'700'}]} numberOfLines={1}>群聊</TextView>
                                        </View>
                                        <View style={[styles.right, {width:Display.w1(160),height:Display.w1(20)}]}>
                                            <TextView style={[{fontSize:13,color:'#858C96'}]} numberOfLines={1}>我的群聊</TextView>
                                        </View>
                                    </View>
                                </View>
                                {/*<View style={[{height:1,width:screenW,opacity:0.5,backgroundColor:'#EEEEEE',marginLeft:Display.w1(80)}]}></View>*/}
                            </TouchableOpacity>
                            <View style={{width:"100%",height:Display.w1(10),backgroundColor:'#f4f4f4'}}></View>
                        </View>
                        :
                        <View>
                            <TouchableOpacity key={'r'} onPress={()=>{
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MessageService", options:{permission:0}});
                            }}>
                                <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(80),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                                    <View style={[styles.center,{width:Display.w1(50),height:Display.w1(80)}]}>
                                        <Image style={{width:Display.w1(40),height:Display.w1(40)}} source={require("../../../image/system_informs.png")}></Image>
                                    </View>
                                    <View style={{marginLeft:4,width:Display.w1(160),height:Display.w1(40)}}>
                                        <View style={[styles.center,{width:Display.w1(160),height:Display.w1(20)}]}>
                                            <TextView style={[{fontSize:16,color:'#27292B',fontWeight:'700'}]} numberOfLines={1}>系统通知</TextView>
                                        </View>
                                        <View style={[styles.right, {width:Display.w1(160),height:Display.w1(20)}]}>
                                            <TextView style={[{fontSize:13,color:'#858C96'}]} numberOfLines={1}>{'您有'+systemCount+'条未读消息'}</TextView>
                                        </View>
                                    </View>
                                    <View style={styles.flex}></View>
                                    {/*未读数改为红点显示*/}
                                    {
                                        systemCount !== 0 ?
                                            <RedBadge type={'number'} count={systemCount} propsStyles={{position: 'relative'}}/>
                                            :null
                                    }
                                </View>
                                <View style={styles.flex}/>
                                <View style={[{height:1,width:screenW,opacity:0.5,backgroundColor:'#EEEEEE',marginLeft:Display.w1(72)}]}></View>
                            </TouchableOpacity>
                            <View style={{width:"100%",height:Display.w1(10),backgroundColor:'#f4f4f4'}}></View>
                        </View>
                }
            </View>
        );
    }
}
IMSessionHeader.propTypes = {
    permissionsCount:PropTypes.number,
    systemCount:PropTypes.number,
    radarCount:PropTypes.number,
}
IMSessionHeader.defaultProps = {
    permissionsCount:0,
    systemCount:0,
    radarCount:0,
}

const mapStateToProps = (state) => {
    const { SwitchModeReducer } = state
    return {
        switchModeReducer:SwitchModeReducer,
    }
}
export default connect(mapStateToProps)(IMSessionHeader);
