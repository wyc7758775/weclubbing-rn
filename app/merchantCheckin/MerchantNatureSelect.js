'use strict';

import React from 'react';
import {
    View, TouchableOpacity, Dimensions, Image, DeviceEventEmitter,
} from 'react-native';

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import Display from "../core/Display";
import UserView from "../core/UserView";
import TitleBar from '../component/TitleBar';
import TextView from "../component/TextView";
import TextInput from "../component/textinput";
import MultiView from "../component/multiview";

import IndustryConstant from "../industry/IndustryConstant";
import CheckinConstant from "./CheckinConstant";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//企业性质选择 企业入驻/个人入驻
class MerchantNatureSelect extends NavView {

    constructor(props) {
        super(props);

        this.onPress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPress)
        {
            this.onPress = this.props.navigation.state.params.onPress;
        }
        var merchantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantData)
        {
            merchantData = this.props.navigation.state.params.merchantData;
        }

        this.state = {
            merchantData:merchantData,
            selectNature:CheckinConstant.isMerchantNature(merchantData),
            reason:"",
        }

    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    btnSave = () => {
        if (this.onPress) {
            this.onPress(this.state.selectNature, this.state.reason);
        }
        this.exitView();
    }

    selectNature = (nature) => {
        this.setState({selectNature:nature});
    }

    renderContentView = () => {
        var rightView = <TouchableOpacity style={{marginRight:Display.w(32)}} onPress={press.onPress(this.btnSave)}>
            <TextView style={{fontSize:16, color:'#323232'}}>保存</TextView>
        </TouchableOpacity>

        return (
            <View style={{width:'100%', height:screenH, backgroundColor:'#fff'}}>
                <TitleBar leftView={this.getBackView()} titleView={'入驻类型'} rightView={rightView}/>
                <View style={[{width:screenW, marginTop:Display.w1(24)}]}>
                    <TextView style={{fontSize:16, color:'#000000', marginLeft:Display.w1(16)}}>类型选择</TextView>
                    <TouchableOpacity style={[styles.editLine, {marginTop:Display.w1(12), height:Display.w1(48), paddingLeft:Display.w1(16)}]} onPress={()=>{ this.selectNature(1); } }>
                        {
                            this.state.selectNature == 1 ?
                                <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/selector.png')}/>
                                :
                                <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/un_selector.png')}/>
                        }
                        <TextView style={{fontSize:16, color:'#37424D', marginLeft:Display.w1(8)}}>企业入驻</TextView>
                    </TouchableOpacity>
                    <View style={{height:0.5, backgroundColor:"#eeeeee", width:'100%', marginLeft:Display.w1(16)}}/>
                    <TouchableOpacity style={[styles.editLine, {marginTop:Display.w1(12), height:Display.w1(48), paddingLeft:Display.w1(16)}]} onPress={()=>{ this.selectNature(0); } }>
                        {
                            this.state.selectNature == 0 ?
                                <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/selector.png')}/>
                                :
                                <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/un_selector.png')}/>
                        }
                        <TextView style={{fontSize:16, color:'#37424D', marginLeft:Display.w1(8)}}>个人入驻</TextView>
                    </TouchableOpacity>
                    <View style={{height:0.5, backgroundColor:"#eeeeee", width:'100%', marginLeft:Display.w1(16)}}/>
                </View>
                <View style={[{width:screenW, marginTop:Display.w1(32)}]}>
                    <TextView style={{fontSize:16, color:'#000000', marginLeft:Display.w1(16)}}>更改原因</TextView>
                    <View style ={{width:Display.w1(343), height:Display.w1(90), marginLeft:Display.w1(16), marginTop:Display.w1(12), borderRadius:8, borderWidth:0.5, borderColor:"#eeeeee"}}>
                        <TextInput placeholder={"请输入更改入驻类型的理由"} placeholderTextColor={"#a0a0a0"} multiline={true}
                                   value={this.state.reason} maxLength={50}
                                   onChangeText={ (context) => { this.setState({reason:context}); } }
                                   style={[{fontSize: 12, color:'#323232'}]}
                        />
                        <View style={[styles.absolute, {bottom:0, right:Display.w1(8)}]}>
                            <TextView style={{color:'#A0A0A0', fontSize:12}}>{this.state.reason.length + '/' + 50}</TextView>
                        </View>
                    </View>
                </View>
                <View style={styles.flex}/>
                <View style={[styles.middle, {paddingTop:Display.w1(20), paddingBottom:Display.w1(10)}]}>
                    <TouchableOpacity style={[styles.editLine]} onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{title:'审核标准',url:IndustryConstant.link_auditStandard}})} )}>
                        <TextView style={{fontSize:12, color:'#A0A0A0'}}>点击查看平台</TextView>
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《审核标准》</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }

}

export default MerchantNatureSelect;