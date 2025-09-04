import React, {PureComponent} from "react";
import ShareModule from "../../component/shareModule";
import PropTypes from "prop-types";
import {View} from "react-native";
import api from "../../core/api";

export default class IMShareModule extends PureComponent {


    parametData =(data)=>{
        let paramet = {};
        if (data && data.shareType) {
            if(data.shareType == 'shareGoods'){

                paramet.eventCode = data && data.eventCode ? data.eventCode : '';
                paramet.product = data.product? data.product : null;
                paramet.merchant = data.merchant? data.product : null;

            }else if(data.shareType == 'shareMerchant'){

                paramet = data;

            }else if(data.shareType == 'shareCard'){

                paramet = data.data;

            }else if(data.shareType == 'shareLive'){

                paramet.merchantUserId = data && data.merchantUserId ? data.merchantUserId:'';
                paramet.merchantCode = data && data.merchantCode ? data.merchantCode:'';
                paramet.channelCode = data && data.channelCode ? data.channelCode:'';
                paramet.watchNumber = data && data.watchNumber ? data.watchNumber:'';
                paramet.chatroomId = data && data.chatroomId ? data.chatroomId:'';
                paramet.chatRoomBgUrl= data && data.chatRoomBgUrl ? data.chatRoomBgUrl:'';
                paramet.chatRoomName = data && data.chatRoomName ? data.chatRoomName:'';
                paramet.enterpriseName = data && data.enterpriseName ? data.enterpriseName:'';

            }else if(data.shareType == 'shareDynamic'){

                paramet = data;

            }else if(data.shareType == 'shareLearn'){

                paramet.title = data && data.title ? data.title:'';
                paramet.id = data && data.id ? data.id:'';
                paramet.data = data;
            }
        }
        return paramet;
    }

    extraData =(data)=>{
        let paramet = {};
        if (data && data.shareType) {
            if(data.shareType == 'shareGoods'){

            }else if(data.shareType == 'shareMerchant'){



            }else if(data.shareType == 'shareCard'){

                paramet.id = data.data && data.data.id ? data.data.id:'';
                paramet.cover = 0;
                paramet.extendId = null,
                paramet.userCode = data.data && data.data.userCode ? data.data.userCode:'';
                paramet.dataList = data.data;
                paramet.codeString = data.data && data.data.merchantCode ? data.data.merchantCode:'';

            }else if(data.shareType == 'shareLive'){

                paramet.roomId = data && data.roomId ? data.roomId:'';
                paramet.bShowPoster = true;
                paramet.itemString = data && data.itemString ? data.itemString:'';
                paramet.merchantCode = data && data.merchantCode ? data.merchantCode:'';

            }else if(data.shareType == 'shareDynamic'){

                paramet.merchantCode = data && data.merchantCode ? data.merchantCode:'';
                paramet.codeString = api.d.user ? api.d.user.merchantCode : null,
                paramet.userId = data && data.userId ? data.userId:'';

            }
        }
        return paramet;
    }

    render() {
        const { data, shareShow, cancleShare } = this.props;
        if (data == null){
            return null;
        }
        return(
            <View style={{flex:1,position:'absolute'}}>
                <ShareModule
                    titleString={data&&data.titleString ? data.titleString : ''}
                    imgUrl={data&&data.imgUrl ? data.imgUrl : data.imgUrl}
                    isShow={shareShow}
                    merchantCode={data&&data.code?data.code:''}
                    eventCode={data&&data.eventCode?data.eventCode:''}
                    type={data&&data.type?data.type:''}
                    data={this.parametData(data)}
                    extraData={this.extraData(data)}
                    bottomArray={['微信', '朋友圈', '链接']}
                    isStaff={data&&data.staff?data.staff:''}
                    relationSelectStore={data&&data.relationSelectStore?data.relationSelectStore:''}
                    cancle={cancleShare}/>
            </View>
        );
    }
}
IMShareModule.propTypes = {
    data:PropTypes.object,
    shareShow:PropTypes.bool,
    cancleShare:PropTypes.func,
}
IMShareModule.defaultProps = {
    data:null,
    shareShow:false,
    cancleShare:null
}
