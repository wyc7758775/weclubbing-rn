import React, {Component} from 'react';
import PropTypes from 'prop-types';

import NavView from "../../../../core/NavView";
import {Dimensions, Image, TouchableOpacity, StyleSheet, DeviceEventEmitter, View} from "react-native";

import api from "../../../../core/api";
import Display from "../../../../core/Display";
import ModelAlert from "../../../../component/ModelAlert";
import BottomMorePop from "./BottomMorePop";

import Toast from "react-native-root-toast";
import NewsUtil from '../../../NewsUtil'

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//操作按钮
class BottomOperationButton extends NavView{

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        data:null,
        onPressShowMore:null,
        permissionData:null,
    };

    props : {
        data:any,
        onPressShowMore:PropTypes.func,
        permissionData:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    //更多弹框是否开启
    IsShowMorePop = () => {
        if (this.bottomPopRef) {
            return this.bottomPopRef.IsShow();
        }
        return false;
    }

    closeMorePop = () => {
        if (this.bottomPopRef) {
            return this.bottomPopRef.close();
        }
    }

    btnShowMore = () => {
        if (this.bottomPopRef) {
            this.bottomPopRef.show();
        }
    }

    btnDel = () => {
        if (this.props.data && this.props.data.syncId) {
            if (this.alertRef) {
                this.alertRef.show({description:'分店无法删除总店同步发布的动态', bShowCancel: false});
            }
        }else {
            if (this.alertRef) {
                this.alertRef.show({description:'确定删除此条动态?', onPressSure:this.deleteDynamic, sureText:'确定'});
            }
        }
    }

    btnEdit = () => {
        let data = NewsUtil.canEditNews(this.props.data);
        if (data && data.result) {
            this.editNews();
        }else if (data && !data.result && data.message) {
            if (this.alertRef) {
                this.alertRef.show({description:data.message, bShowCancel: false});
            }
        }
    }

    editNews = () => {
        if(this.props.permissionData && this.props.permissionData.status == 1){
            this.openView('MerchantNewsEdit', {
                data: this.props.data,
                tagCode: this.props.data.merchant ? this.props.data.merchant.tagCode : null,
                permissionCode:this.props.permissionData.code
            });
        }else{
            this.openView('MerchantNewsEdit', {
                data: this.props.data,
                tagCode: this.props.data.merchant ? this.props.data.merchant.tagCode : null,
            });
        }

    }

    deleteDynamic = () => {
        if (this.props.data) {
            let params = {id:this.props.data.id};
            if (this.props.permissionData) {
                params.merchantCode = this.props.permissionData.code;
            }
            api.bizUserMerchantNewDelParams(params , this.merchantNewDelSuccess, this.merchantNewDelError);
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

    render() {
        if(!this.props.data){
            return <View/>;
        }

        let isMine = false;
        if (this.props.permissionData && api.d.user && this.props.permissionData.userId == this.props.data.merchant.userId) {
            isMine = true;
        }
        if (this.props.data.merchant && api.d.user && this.props.data.merchant.userId == api.d.user.id) {
            isMine = true;
        }

        return (
            <View>
                <TouchableOpacity style={[styles.buttonStyle]} onPress={this.btnShowMore}
                >
                    <Image style={{width: Display.w1(20), height: Display.w1(20), tintColor: '#a0a0a0'}}
                           source={require('../../../../img/merchant/news/icon_more_point.png')}/>
                </TouchableOpacity>
                {/*提示框*/}
                <ModelAlert blankSpaceCanClose={false} ref={(ref)=>{ this.alertRef = ref; }} title={'提示'}/>
                <BottomMorePop data={this.props.data} isMine={isMine} onPressDel={this.btnDel} onPressEdit={this.btnEdit}
                               onPressShowMore={this.props.onPressShowMore}
                               permissionData={this.props.permissionData}
                               ref={(ref)=>{
                                   if (ref) {
                                       this.bottomPopRef = ref
                                   }
                               }}
                />
            </View>
        )
    }
}

const styles = StyleSheet.create({
    buttonStyle:{
        justifyContent: 'center',
        alignItems: 'center',
        width: Display.w1(56),
        height: '100%'
    },
    centerView:{
        justifyContent: 'center',
        alignItems: 'center',
    },
})

export default BottomOperationButton;
