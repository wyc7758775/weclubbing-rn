import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import React, {PureComponent} from "react";
import liveApi from "../../../../service";
import styles from "../../../../../core/styles";
import Display from "../../../../../core/Display";
import TextView from "../../../../../component/TextView";
import PropTypes from "prop-types";
import ShareModule
    from "../../../../../component/shareModule";
import api
    from "../../../../../core/api";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class LiveShare extends PureComponent {

    constructor(props) {
        super(props);
        this.state = {
            isShare: true,
            inviteStatus:true,
        }
        this.bShowLiveRoomPosterBtn = false;
    }

    componentDidMount() {
        api.getVariableconfig({variable:'LiveRoomPosterShow'},
            (status, resultCode, message, data)=>{
                if (data == 1) {
                    this.bShowLiveRoomPosterBtn = true;
                }
            },
            (status, resultCode, message, data)=>{
            });
    }

    openRules = () => {

    }

    getShareModuleHandle = (type) => {
        this.setState({isShare:true},()=>{
            if (this.shareModuleHandle) {
                this.shareModuleHandle.mainHandle(type);
            }
        });
    }

    render() {
        const { roomDetailsData, merchantData, liveTitle, liveImage } = this.props;
        const { isShare } = this.state;

        let enterpriseName = merchantData && merchantData.name ? merchantData.name : '企业';
        let merchantHeadimg = merchantData && merchantData.headimg ? merchantData.headimg : merchantData && merchantData.bgUrls && merchantData.bgUrls.length > 0 ? merchantData.bgUrls[0] : 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
        if (merchantData && merchantData.headimg && merchantData.headimg != null && merchantData.headimg != undefined) {
            merchantHeadimg = merchantData.headimg;
        }
        let titleString = liveTitle + '的直播间，快来看!';
        let merchantCode = null;
        if (merchantData) {
            merchantCode = merchantData.code ? merchantData.code : merchantData.merchantCode;
        }
        let chatroomId = roomDetailsData && roomDetailsData.id ? roomDetailsData.id : '';
        return (
            <View style={[{width: screenW, marginTop: Display.w1(40)}]}>
                <View style={[styles.centerView, styles.line, { width: screenW, height: Display.w1(20)}]}>
                    <View style={{width: Display.w1(26), height: 1, backgroundColor: '#8F9DA8' }}/>
                    <TextView style={[{fontSize: 12, color: '#ffffff', marginLeft: Display.w1(10), marginRight: Display.w1(10)}]}>快邀请好友来看直播吧</TextView>
                    <View style={{width: Display.w1(26), height: 1, backgroundColor: '#8F9DA8' }}/>
                </View>
                <View style={[styles.flex, styles.centerView, styles.line, {marginTop: Display.w1(16)}]}>
                    <TouchableOpacity style={[styles.centerView, {width: Display.w1(22), height: Display.w1(22)}]} onPress={()=>{ this.getShareModuleHandle('PYQ')  }}>
                        <Image source={require("../../image/share_pengyouquan-24.png")} style={{width: Display.w1(22), height: Display.w1(22)}}/>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, {width: Display.w1(22), height: Display.w1(22), marginLeft: Display.w1(24), marginRight: Display.w1(24)}]} onPress={()=>{ this.getShareModuleHandle('Friend') }}>
                        <Image source={require("../../image/share_wechat-24.png")} style={{width: Display.w1(22), height: Display.w1(22)}}/>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, {width: Display.w1(22), height: Display.w1(22)}]} onPress={()=>{ this.getShareModuleHandle('Url') }}>
                        <Image source={require("../../image/share_copy-24.png")} style={{width: Display.w1(22), height: Display.w1(22)}}/>
                    </TouchableOpacity>
                </View>
                {
                    isShare ?
                        <ShareModule
                            ref={(ref) => this.shareModuleHandle = ref}
                            titleString={titleString}
                            imgUrl={liveImage}
                            isShow={false}
                            type={'pushLive'}
                            data={merchantData}
                            extraData={{
                                roomId: chatroomId,
                                bShowPoster: this.bShowLiveRoomPosterBtn,
                                merchantCode: merchantCode,
                                channelCode: merchantCode,
                                watchNumber: 0,
                                chatRoomBgUrl:liveImage,
                                chatRoomName: liveTitle,
                                enterpriseName:enterpriseName,
                                merchantHeadimg:merchantHeadimg
                            }}
                            bottomArray={[ '海报', '微信', '朋友圈', '链接']}
                            isStaff={2}
                            merchantCode={merchantCode}
                            cancle={() => {
                                this.setState({isShare: false});
                            }}/> : null
                }
            </View>
        );
    }
}

LiveShare.propTypes = {
    roomDetailsData: PropTypes.object,
    merchantData: PropTypes.object,
    liveTitle: PropTypes.string,
    liveImage: PropTypes.string,
}

LiveShare.defaultProps = {
    roomDetailsData: null,
    merchantData: null,
    liveTitle: '',
    liveImage: '',
}
