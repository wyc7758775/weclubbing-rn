import React from 'react';
import PropTypes from 'prop-types';

import { Image, Text, View, TouchableOpacity, DeviceEventEmitter} from 'react-native';

import Toast from "react-native-root-toast";

import Display from '../../../core/Display';
import styles from '../../../core/styles';
import press from '../../../core/press';
import util from '../../../core/util';
import api from '../../../core/api';
import ImageCache from '../../../component/ImageCache';
import TextView from '../../../component/TextView';
import ModelAlert from '../../../component/ModelAlert';
import NewsUtil from "../../NewsUtil";
import CheckinConstant from "../../../merchantCheckin/CheckinConstant";
import WrapComponent from "../../../component/wrap-component/WrapComponent";

/**
 * 直播动态
 */
export class NewLive extends React.PureComponent {
    constructor(props) {
        super(props);

        this.state = {
            merchantStatus:null,
        }
    };

    static defaultProps = {
        onPress:null,
        permissionData:null,
        data:null,
    };

    props : {
        onPress:PropTypes.func,
        permissionData:any,
        data:any,
    };

    componentDidMount() {
        //获取企业状态，拿是否在直播中的数据
        var paramsData = null;
        if (this.props.data && this.props.data.params) {
            paramsData = util.jsonParse(this.props.data.params);
            if (paramsData.merchantCode) {
                api.merchantStatus(paramsData.merchantCode,this.merchantStatusSuccess,this.merchantStatusError);
            }
        }
    }

    componentWillUnmount(){
    }

    btnDel = () => {
        if (this.alertRef) {
            this.alertRef.show({description:'确定删除此条动态?', onPressSure:this.deleteDynamic, sureText:'确定'});
        }
    }

    deleteDynamic = () => {
        if (this.props.data) {
            var id = this.props.data.id;
            api.bizUserMerchantNewDel(id, this.merchantNewDelSuccess, this.merchantNewDelError);
        }
    }

    merchantNewDelSuccess = (status, resultCode, message, data) => {
        Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('merchantNewDel', this.props.data.id);
        DeviceEventEmitter.emit('merchantNewReLoad');
    }

    merchantNewDelError = (status, resultCode, message, data) => {
        Toast.show("删除失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    merchantStatusSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.setState({merchantStatus:data});
        }
    }

    merchantStatusError = (status, resultCode, message, data) =>{
    }

    openLiveRoom = () => {
        if (this.props.onPress) {
            let live = 0;
            if (this.state.merchantStatus && this.state.merchantStatus.live) {
                live = this.state.merchantStatus && this.state.merchantStatus.live;
            }
            this.props.onPress({live:live});
        }
    }

    render() {
        let data = this.props.data;

        let merchantHeadimg = null;
        let merchantName = '';

        var paramsData = null;
        if (data && data.params) {
            paramsData = util.jsonParse(data.params);
        }

        let isLive = false;
        if (this.state.merchantStatus && this.state.merchantStatus.live && this.state.merchantStatus.isPrivate == 0) {
            isLive = true;
        }
        var timeStr = isLive ? '正在直播，快来看看 · ' : '直播已结束 · ';
        if (paramsData && paramsData.time) {
            timeStr += util.diaplayTime(paramsData.time * 1000);
        }
        if (paramsData && paramsData.images && paramsData.images[0]) {
            merchantHeadimg = paramsData.images[0];
        }
        if (paramsData && paramsData.merchantName) {
            merchantName = paramsData.merchantName;
        }
        let itemHeight = NewsUtil.liveNewItemHeight();

        let isMine = false;
        if (data && data.merchant && api.d.user && data.merchant.userId == api.d.user.id) {
            isMine = true;
        }

        //当前页面是管理页时才显示删除
        let scenes = api.d.scenes;
        let bShowDelBtn = false;
        if(scenes && scenes.length>0) {
            if (scenes[scenes.length - 1].route.routeName == "MerchantNewsManager" || scenes[scenes.length - 1].route.routeName == "GuideRealEstate") {
                bShowDelBtn = true;
            }
        }

        let merchantTypeIcon = null;
        if (paramsData && paramsData.merchantType) {
            if (paramsData.merchantType == CheckinConstant.channel) {
                merchantTypeIcon = <Image style={{width:Display.w1(30), height:Display.w1(12), marginLeft:Display.w1(4), resizeMode:'contain'}} source={require('../../../img/merchant/channel.png')}/>
            }else if (paramsData.merchantType == CheckinConstant.ultimate) {
                merchantTypeIcon = <Image style={{width:Display.w1(30), height:Display.w1(12), marginLeft:Display.w1(4), resizeMode:'contain'}} source={require('../../../img/merchant/ultimate.png')}/>
            }else if (paramsData.merchantType == CheckinConstant.mainStore || paramsData.merchantType == CheckinConstant.branchStore) {
                merchantTypeIcon = <Image style={{width:Display.w1(30), height:Display.w1(12), marginLeft:Display.w1(4), resizeMode:'contain'}} source={require('../../../img/merchant/main_store.png')}/>
            }
        }

        return (
            <TouchableOpacity style={[styles.editLine, {
                width: Display.w1(343),
                paddingHorizontal: Display.w1(16),
                height:itemHeight,
            }]} onPress={press.onPress(this.openLiveRoom)} activeOpacity={0.9}>
                <Image source={require('../icon/newLiveBg.png')} style={{position: 'absolute', left: 0, top: 0, width:Display.w1(343), height:Display.w1(60), resizeMode:'contain'}}/>
                {
                    merchantHeadimg && merchantHeadimg.length > 0 ?
                        <ImageCache source={api.toSource(merchantHeadimg)} width={Display.w1(36)} height={Display.w1(36)} borderRadius={8}/>
                        :
                        <View style={{backgroundColor:"#eeeeee",width:Display.w1(36), height:Display.w1(36), borderRadius:8}}></View>
                }
                <View style={[{marginLeft:Display.w1(12), flex:1}]}>
                    <View style={[styles.line,styles.middle]}>
                        <TextView style={{fontSize:12, color:"#000000", maxWidth:Display.w1(144)}} numberOfLines={1}>{merchantName}</TextView>
                        {merchantTypeIcon}
                        <View style={styles.flex}/>
                    </View>
                    <TextView style={{fontSize:11, color:'#a0a0a0', marginTop:Display.w1(2)}}>{timeStr}</TextView>
                </View>
                {
                    isLive ?
                        <View style={[styles.centerView]}>
                            <View style={[{
                                backgroundColor: '#FF476C',
                                paddingVertical: Display.w1(2),
                                paddingHorizontal: Display.w1(4),
                                borderRadius: Display.w1(12)}]}
                            >
                                <TextView style={{color: '#fff', fontSize:11}}>直播中</TextView>
                            </View>
                            <Image source={require('../icon/icon_live_GIF.gif')} style={{width:Display.w1(16), height:Display.w1(13), marginTop:Display.w1(6)}}/>
                        </View>
                        :null
                }
                {
                    !isLive && isMine && bShowDelBtn ?
                        <TouchableOpacity style={[styles.absolute, styles.center, {bottom:0, right:0, paddingHorizontal:Display.w1(16), height: Display.w1(30)}]} onPress={press.onPress(this.btnDel)}
                        >
                            <TextView style={{fontSize: 10, color: '#37424D'}}>删除</TextView>
                        </TouchableOpacity>
                        :
                        null
                }
                {/*提示框*/}
                <ModelAlert ref={(ref)=>{ this.alertRef = ref; }} title={'提示'}/>
            </TouchableOpacity>
        );
    }
}

export default WrapComponent(NewLive);
