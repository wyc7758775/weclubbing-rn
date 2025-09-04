'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import { View, TouchableOpacity, ListView} from 'react-native';
import Toast from "react-native-root-toast";

import styles from "./core/styles";
import util from "./core/util";
import NavView from './core/NavView';
import press from "./core/press";
import api from "./core/api"

import ScrollView from "./component/scrollview";
import Display from "./core/Display";
import MediaEditor from "./component/MediaEditor";
import MediaView from "./component/MediaView";
import TextView from "./component/TextView";
import TitleBar from "./component/TitleBar";
import Divider from "./component/Divider";
import MultiView from "./component/multiview";

class MerchantCredentialManage extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            showDelete:false,
            listLicenseId:null,
            listId:null,
            list:[],
            licenseList:[],
        }
        this.listSize = 9;
        this.licenseListSize = 9;
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
    }

    componentDidMount() {
        this.info();
    }

    componentWillUnmount() {
    }

    componentWillMount(){
    }

    info = () => {
        if (api.d.user) {
            api.bizUserMerchantCertList(null, 0, 50, api.d.user.merchantCode, this.loadSuccess, this.loadError);
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        // var list = this.state.list;
        // if(data && data.certificateUrls){
        //     list = data.certificateUrls;
        // }
        // this.setState({list:list});
        if (data) {
            var list = [];
            var listLicense = [];
            var listId = null;
            var listLicenseId = null;
            for (var i = 0; i < data.length; i++) {
                if (data[i].type == 'license' && data[i].fileUrls) {
                    listLicense = data[i].fileUrls;
                    listLicenseId = data[i].id;
                }else if (data[i].type == 'award' && data[i].fileUrls) {
                    list = data[i].fileUrls;
                    listId = data[i].id;
                }
            }
            if (list.length > 0 || listLicense.length > 0) {
                this.setState({list:list, licenseList:listLicense, listId:listId, listLicenseId:listLicenseId});
            }
        }
    };

    loadError = (status, resultCode, message, data) => {
    };

    check = (src) => {
        var des = [];
        for(var i = 0; i < src.length; i ++){
            if(src[i]) {
                des.push(src[i]);
            }
            if(des && des.length >= 9){
                break;
            }
        }
        return des;
    };

    editSaves = (key, data, index) => {
        var length = index == 0 ? this.licenseListSize : this.listSize;
        var src = index == 0 ? this.licenseSrc : this.src;
        if(key != -1){
            src = [];
        }
        for(var i = 0; i < data.length; i ++){
            if(data[i]) {
                src.push(data[i]);
            }
            if(src && src.length >= length){
                break;
            }
        }
        if (index == 0) {
            this.setState({licenseList:this.check(src)});
        }else{
            this.setState({list:this.check(src)});
        }
    };

    editSave = (key, data, index) => {
        var src = index == 0 ? this.licenseSrc : this.src;
        if(key == -1){
            src.push(data);
        } else {
            src[key] = data;
        }
        if (index == 0) {
            this.setState({licenseList:this.check(src)});
        }else{
            this.setState({list:this.check(src)});
        }
    };

    btnSave = () => {
        // var params = {
        //     item:'certificate',
        //     value:JSON.stringify(this.state.list),
        // }
        // api.bizMerchantEditItem(params, this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
        this.saveType = 0;
        if (this.state.listId) {
            this.saveType += 1;
            var params = {};
            params.id = this.state.listId;
            params.type = "award";
            params.fileUrls = JSON.stringify(this.state.list);
            api.bizUserMerchantCertEdit(params, this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
        }else if (this.state.list.length > 0){
            this.saveType += 1;
            var params = {};
            params.type = "award";
            params.fileUrls = JSON.stringify(this.state.list);
            api.bizUserMerchantCertAdd(params, this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
        }

        if (this.state.listLicenseId) {
            this.saveType += 1;
            var params = {};
            params.id = this.state.listLicenseId;
            params.type = "license";
            params.fileUrls = JSON.stringify(this.state.licenseList);
            api.bizUserMerchantCertEdit(params, this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
        }else if (this.state.licenseList.length > 0){
            this.saveType += 1;
            var params = {};
            params.type = "license";
            params.fileUrls = JSON.stringify(this.state.licenseList);
            api.bizUserMerchantCertAdd(params, this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
        }

        if (this.saveType > 0) {
            this.setState({status:'loading'});
        }
    }

    bizMerchantEditItemSuccess = (status, resultCode, message, data) => {
        this.saveType -= 1;
        if (this.saveType == 0) {
            this.setState({status:'content'});
            this.exitView();
            Toast.show('保存成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    bizMerchantEditItemError = (status, resultCode, message, data) => {
        this.saveType = 0;
        this.setState({status:'content'});
        Toast.show('保存失败！'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    renderContentView = () => {
        let rightView = this.getPressView(this.state.showDelete ? "完成" : "编辑", () => {this.setState({showDelete:!this.state.showDelete})});

        var list = this.state.list;
        let src = [];
        var ll = [];
        for(var i = 0; i < list.length ; i++){
            var url = list[i].trim();
            if (url.length > 0) {
                var uri = api.toUrl(url);
                src.push(url);
                ll.push({index: ll.length, url: list[i], source: {uri: uri}});
            }
            if(ll.length >= this.listSize){
                break;
            }
        }
        if(list.length < this.listSize){
            ll.push({index:-1, uri:null, source:null});
        }
        this.src = src;
        let lls = this.ds.cloneWithRows(ll);

        //执照
        let licenseSrc = [];
        var licenseList = this.state.licenseList;
        let srcLicense = [];
        var llLicense = [];
        for(var i = 0; i < licenseList.length ; i++){
            var url = licenseList[i].trim();
            if (url.length > 0) {
                var uri = api.toUrl(url);
                licenseSrc.push(url);
                llLicense.push({index: llLicense.length, url: licenseList[i], source: {uri: uri}});
            }
            if(llLicense.length >= this.licenseListSize){
                break;
            }
        }
        if(licenseList.length < this.licenseListSize){
            llLicense.push({index:-1, uri:null, source:null});
        }
        this.licenseSrc = licenseSrc;
        let llsLicense = this.ds.cloneWithRows(llLicense);

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'资质证书'} rightView={rightView}/>
                <ScrollView>
                    <View style={[styles.flex, {padding:Display.w1(15)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{fontSize:18, color: "#323232"}}>营业执照</TextView>
                            <TextView style={{fontSize:12, color: "#a0a0a0"}}>（餐饮营业执照）</TextView>
                        </View>
                        <ListView dataSource={llsLicense}
                                  style={{marginTop:Display.w1(15)}}
                                  renderRow={(data) => { return (
                                      data.index == -1 ?
                                          <MediaEditor key={"" + data.index}
                                                       width={Display.w1(110)+Display.w1(3)*2} height={Display.w1(110)+Display.w1(3)*2}
                                                       source={api.toSource(data.url)} data={data.index} count={data.index == -1 ? this.licenseListSize - licenseList.length : 1} showAdd={true} showDelete={false}
                                                       onSave={(key, data)=>{this.editSave(key, data, 0);}} onSaves={(key, data)=>{this.editSaves(key, data, 0);}} upload={api.uploadFile} uploads={api.uploadFiles}/>
                                          :
                                          <MediaView width={Display.w1(110)+Display.w1(3)*2} height={Display.w1(110)+Display.w1(3)*2} showDelete={this.state.showDelete} borderWidth={Display.w1(3)} source={api.toSource(data.url)} list={licenseList}
                                                     onSave={(key, data)=>{this.editSave(key, data, 0);}} onSaves={(key, data)=>{this.editSaves(key, data, 0);}} index={data.index} data={data.index}/>
                                  ); }}
                                  enableEmptySections={true} removeClippedSubviews={false}
                                  contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:Display.w1(342)}}
                                  scrollEnabled={false}/>
                    </View>
                    <Divider height={Display.w1(10)} backgroundColor={"#f4f4f4"}/>
                    <View style={[styles.flex, {padding:Display.w1(15)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{fontSize:18, color: "#323232"}}>获奖证书</TextView>
                            <TextView style={{fontSize:12, color: "#a0a0a0"}}>（选填）</TextView>
                        </View>
                        <ListView dataSource={lls}
                                  style={{marginTop:Display.w1(15)}}
                                  renderRow={(data) => { return (
                                      data.index == -1 ?
                                          <MediaEditor key={"" + data.index}
                                                       width={Display.w1(110)+Display.w1(3)*2} height={Display.w1(110)+Display.w1(3)*2}
                                                       source={api.toSource(data.url)} data={data.index} count={data.index == -1 ? this.listSize - list.length : 1} showAdd={true} showDelete={false}
                                                       onSave={(key, data)=>{this.editSave(key, data, 1);}} onSaves={(key, data)=>{this.editSaves(key, data, 1);}} upload={api.uploadFile} uploads={api.uploadFiles}/>
                                          :
                                          <MediaView width={Display.w1(110)+Display.w1(3)*2} height={Display.w1(110)+Display.w1(3)*2} showDelete={this.state.showDelete} borderWidth={Display.w1(3)} source={api.toSource(data.url)} list={list}
                                                     onSave={(key, data)=>{this.editSave(key, data, 1);}} onSaves={(key, data)=>{this.editSaves(key, data, 1);}} index={data.index} data={data.index}/>
                                  ); }}
                                  enableEmptySections={true} removeClippedSubviews={false}
                                  contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:Display.w1(342)}}
                                  scrollEnabled={false}/>
                    </View>
                    <View style={[styles.middle]}>
                        <TouchableOpacity style={[styles.centerView, {width: Display.w1(345),
                            height: Display.w1(48),
                            borderRadius: 3,
                            backgroundColor: global_mainColor.mainColor,
                            marginTop:Display.w1(47),
                            marginBottom:Display.w1(36),
                        }]}
                            onPress={this.btnSave}
                        >
                            <TextView style={{fontSize:18, color:'#ffffff', fontWeight:'600'}}>上传审核</TextView>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

}

export default MerchantCredentialManage;