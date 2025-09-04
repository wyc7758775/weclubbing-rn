import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, DeviceEventEmitter, Image, Platform} from 'react-native';
import styles from "./core/styles";
import api from "./core/api";
import ModelAlert from "./component/ModelAlert";
import CheckinConstant from "./merchantCheckin/CheckinConstant";
import NavView from "./core/NavView";

//企业资料审核提示框
class MerchantAuditTips extends NavView {
    constructor(props) {
        super(props);

        this.state={
            closePastDue:false,
            data:null,
        }
        if (this.state.data) {
            this.setDefault = true;
        }else {
            this.setDefault = false;
        }
    }

    static defaultProps = {
        merchantData:null,
        onPressSure:null,
        onPressCancel:null,
    };
    props : {
        merchantData:any,       //商家数据， 需要用merchant/info/audit接口返回的数据
        onPressSure:PropTypes.func,
        onPressCancel:PropTypes.func,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    componentWillReceiveProps(nextProps) {
        // console.warn('setDefault'+this.setDefault)
        // if(nextProps.merchantData && this.setDefault) {
        //     if (nextProps.merchantData && !this.state.data) {
        //         console.warn('merchantData');
        //         this.setState({data:nextProps.merchantData});
        //         this.setDefault = false;
        //     }
        // }
    }

    onPressCancel = () => {
        if (this.alertRef) {
            this.alertRef.show();
        }
    }

    onPressSure = () => {
        this.openView('MerchantInfoAuditEdit');
    }

    render() {
        if (!this.props.merchantData) {
            return null;
        }

        var data = this.props.merchantData;

        var bShow = false;
        var title = "";
        var description = "";
        var sureText = "";
        var cancelText = "";
        var auditStatus = data.statusAudit;
        //判断是否填写完资料
        if (data.dataStatus == 0 && auditStatus == CheckinConstant.auditStatusProgress) {
            bShow = true;
            title = '完善资料信息';
            description = '为了通过客服审核，请尽快完善资料信息';
            sureText = '前去完善';
            cancelText = '忽略';
        }
        //判断审核状态不过
        var auditArr = CheckinConstant.getItemsAuditStatusArr(data);
        for (var i = 0; i < auditArr.length; i++) {
            if (auditArr[i] == CheckinConstant.auditStatusFail) {
                bShow = true;
                title = '审核失败';
                description = '请重新上传资料';
                sureText = '重新上传';
                cancelText = '忽略';
                break;
            }
        }

        if (!bShow) {
            return null;
        }
        return (
            <ModelAlert title={title} description={description} onPressSure={this.onPressSure} onPressCancel={this.onPressCancel} bShowDefault={true}
                        sureText={sureText} cancelText={cancelText}
                ref={(ref)=>{
                    this.alertRef = ref;
                }}
            />
        )
    }

}

export default MerchantAuditTips;

