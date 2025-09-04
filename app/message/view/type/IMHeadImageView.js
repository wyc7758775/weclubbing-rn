import React, {PureComponent} from "react";
import {DeviceEventEmitter, Platform, TouchableOpacity, View} from "react-native";
import press from "../../../core/press";
import ImageCache from "../../../component/ImageCache";
import api from "../../../core/api";
import PropTypes, {any} from "prop-types";
import Display from "../../../core/Display";
import imUtil from "../../util/imUtil";
import Toast from "react-native-root-toast";

const RNFS = require('react-native-fs');
export default class IMHeadImageView extends PureComponent {

    constructor(props) {
        super(props);
        this.state = {
            groupdata:null,
        }
    }
    componentWillMount() {
        const { data, othersData } = this.props;
        // 预防群没有头像
        if (data && data.from){
            api.HuanXinImUserInfo(data.from,(status, resultCode, message, data) => {
                if (data) {
                    this.setState({groupdata:data});
                }
            });
        }
    }

    openChatImage = (cardDeta) => {
        const { data, othersData, lookEachOther, groupInfoData, identity, chatType, cardImageArr , merchantCode, checkList } = this.props;
        // 如果是群聊，群主可以随意查看成员头像，成员是否能看需要lookEachOther做判断，1可看，0禁止，但是成员可以查看自己的名片
        if (othersData.type == 1){
            // if (groupInfoData && groupInfoData.owner && api.d.user && api.d.user.id && groupInfoData.owner == api.d.user.id) {
            //     imUtil.personalBusinessCardDetails(cardDeta.item);
            // }else {
            //     if (lookEachOther != 0) {
            //         imUtil.personalBusinessCardDetails(cardDeta.item);
            //     } else {
            //         if (data.from && api.d.user && api.d.user.id && data.from == api.d.user.id && identity == 'oneself'){
            //             imUtil.personalBusinessCardDetails(cardDeta.item);
            //         }else {
            //             Toast.show("群主设置了访问权限，无法访问", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            //         }
            //     }
            // }
            imUtil.personalBusinessCardDetails(cardDeta.item);

        } else {
            if (cardDeta && cardDeta.image) {
                let imageUrl = '';
                if (cardDeta.image.uri){
                    imageUrl = [cardDeta.image.uri];
                }else{
                    imageUrl = [cardDeta.image];
                }
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MediaPageView", options:{list:imageUrl, index:0}});
            }
        }
    }

    render() {
        const { data, identity, chatType, othersData, cardImageArr , merchantCode, checkList, groupMembersDatas } = this.props;
        let headimg = '';
        let showImage = '';
        let checkDetailData = null;
        if (data && othersData) {
            // chatType=0单聊，chatType=1群聊
            if (chatType == 0){
                if (data.from && api.d.user && api.d.user.id && data.from == api.d.user.id && identity == 'oneself'){
                    //自己头像
                    headimg = api.d.user && api.d.user.headimg ? api.d.user.headimg : '';
                    showImage = headimg;
                } else {
                    //别人头像
                    headimg = othersData.headimg ?  api.toSource(othersData.headimg) : '';
                    showImage = headimg;
                }
            }else {
                //本地有缓存的用缓存
                if (cardImageArr.length > 0){
                    let rootDir = Platform.OS === 'ios' ? RNFS.LibraryDirectoryPath : RNFS.ExternalDirectoryPath;
                    for (let i = 0; i < cardImageArr.length; i++)  {
                        let imagedata = cardImageArr[i];
                        if (othersData && othersData.type) {
                            if (othersData.type == 1){
                                // type=1(企业群)
                                if ( imagedata.userId && data.from && imagedata.userId == data.from && imagedata.merchantCode && this.props.merchantCode && merchantCode && imagedata.merchantCode == merchantCode) {
                                    if (imagedata.imageName){
                                        headimg =  'file://' + `${rootDir}/head` + '/' + imagedata.imageName;
                                    }
                                }
                            } else if (othersData.type == 3 && othersData.groupId){
                                // type=3(业务群)
                                if (imagedata.userId && imagedata.groupId && data.from && imagedata.userId == data.from && othersData.groupId && imagedata.groupId == othersData.groupId) {
                                    if (imagedata.imageName){
                                        headimg =  'file://' + `${rootDir}/groupmember` + '/' + imagedata.imageName;
                                    }
                                }
                            }
                        }
                    }
                }
                // 用key=userId取昵称
                if (groupMembersDatas && groupMembersDatas[data.from] && groupMembersDatas[data.from] != undefined && groupMembersDatas[data.from].headimg  && headimg == '') {
                    headimg = groupMembersDatas[data.from].headimg;
                }
                // 没有缓存的或者图片为空时就用名片头像
                if (checkList.length > 0 && headimg == ''){
                    for (let i = 0; i < checkList.length; i++)  {
                        let carkdata = this.props.checkList[i];
                        if (carkdata.userId == data.from) {
                            headimg  = carkdata.headimg ? api.toSource(carkdata.headimg) : '';
                        }
                        if (carkdata.userId && api.d.user && api.d.user.id && data.from && carkdata.userId == api.d.user.id && carkdata.userId == data.from) {
                            headimg = carkdata.headimg ? carkdata.headimg : 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
                        }
                    }
                }
                //点击需要显示的大图，缓存的都是小图，所以取名片里的
                 if (checkList.length > 0){
                    for (let i = 0; i < checkList.length; i++)  {
                        let carkdata = this.props.checkList[i];
                        if (carkdata.userId == data.from) {
                            showImage  = carkdata.headimg ? api.toSource(carkdata.headimg) : '';
                            checkDetailData = carkdata;
                        }
                        if (carkdata.userId && api.d.user && api.d.user.id && data.from && carkdata.userId == api.d.user.id && carkdata.userId == data.from) {
                            showImage = carkdata.headimg ? carkdata.headimg : 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
                            checkDetailData = carkdata;
                        }
                    }
                }
                // 判断如果都没有的情况下，只能用用户信息了，因为企业群有时候名片失效，他还在群里，但是企业名片没了
                if (headimg == ''){
                    headimg = this.state.groupdata && this.state.groupdata.headimg ? this.state.groupdata.headimg : '';
                }

            }
        }
        return(
            <TouchableOpacity style={{}} onPress={press.onPress(this.openChatImage,{image:showImage,item:checkDetailData})}>
                <ImageCache width={Display.w1(36)} height={Display.w1(36)} source={headimg} borderRadius={5}/>
            </TouchableOpacity>
        );
    }
}
IMHeadImageView.propTypes = {
    data:any,
    identity:PropTypes.string,
    chatType:PropTypes.number,
    othersData:PropTypes.object,
    cardImageArr:PropTypes.array,
    merchantCode:any,
    checkList:PropTypes.array,
    lookEachOther:PropTypes.number,
    groupInfoData:PropTypes.object,
    groupMembersDatas:PropTypes.object,
}
IMHeadImageView.defaultProps = {
    data:null,
    identity:'',
    chatType:0,
    othersData:null,
    cardImageArr:[],
    merchantCode:null,
    checkList:[],
    lookEachOther:0,
    groupInfoData:null,
    groupMembersDatas:null,
}
