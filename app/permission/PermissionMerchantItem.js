/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter} from "react-native";

import styles from '../core/styles';
import TextView from "../component/TextView";
import api from "../core/api";
import Display from "../core/Display";
import ImageCache from "../component/ImageCache";
import PermissionEnterIcons from "./PermissionEnterIcons";
import PermissionMerchantManager from "./PermissionMerchantManager";
import Toast from "react-native-root-toast";


class PermissionMerchantItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            permissions:[],
            undeal:[],
        }
    }


    static defaultProps = {
        data:null,
        onPress:null,
    }

    props : {
        data:any,
        onPress:PropTypes.func,

    };

    componentDidMount() {
        //获取拥有的权限
        if(this.props.data && api.d.user){
            api.biz_user_merchant_permission_list(this.props.data.code,api.d.user.id,this.loadSuccess,this.loadError)
        }
    }
    componentWillUnmount(){
    }

    loadSuccess = (status, resultCode, message, data) => {
        if(data){
            this.setState({permissions:data});
        }
    };
    loadError = (status, resultCode, message, data) => {

    };

    render() {

        var data = this.props.data;
        if(!data){
            return <View/>
        }
        var name = data.name ? data.name:'';
        if(name){
            name = name.replace(/[\r\n]/g,"");
        }
        var tags = data.tagName ? data.tagName:'';
        var permissions = this.state.permissions;
        var arrText = [];
        var num = 0;
        for(var i = 0;i<permissions.length;i++){
            var item = permissions[i];
            let index =i;
            if(item.status && item.status == 1 && item.permission){
                num++;
                arrText.push(
                    <TextView key={'per'+index} style={[styles.fontNomal12,{marginRight:Display.w1(10)}]}>{item.permissionStr}</TextView>
                )
            }
        }

        var bg = data.bgUrls && data.bgUrls.length>0 ? api.toSource(data.bgUrls[0]):'';

        let statusText = '';
        if (data.status == 3) {
            statusText = '授权企业已过期';
        }else if (data.status == -1) {
            statusText = '授权企业已注销';
        }else if (data.hidden == 1) {
            statusText = '授权企业被下架';
        }

        return (
            <TouchableOpacity onPress={()=>{
                //status:1(通过) status:2(审核中) status:3(过期) status:4(被拒) status:-1(注销)
                if(data.status == 1 && data.hidden != 1){
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"PermissionMerchantManager",options:{data:this.props.data}});
                }else if(data.status == 2){
                    Toast.show('授权企业审核中！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else if(data.status == 3){
                    Toast.show('授权企业已过期！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else if(data.status == 4){
                    Toast.show('授权企业已被拒绝！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else if(data.status == -1){
                    Toast.show('授权企业已注销！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else if(data.hidden == 1){
                    Toast.show('授权企业被下架！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else{
                    Toast.show('授权企业已失效！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }

            }} style={{borderRadius:6,marginRight:Display.w1(15),marginLeft:Display.w1(15),marginTop:Display.w1(15),backgroundColor:"#ffffff"}}>
                <View style={[styles.absolute,{borderRadius:6}]}>
                    <ImageCache resizeMode={"cover"} quality={100} width={Display.w1(346)} height={Display.w1(165)} source ={bg} borderRadius={6}></ImageCache>
                </View>
                <View style={[{padding:Display.w1(10),marginTop:Display.w1(110),backgroundColor:"#ffffff"}]}>
                    <TextView numberOfLines={2} style={[styles.fontTitle16,{width:Display.w1(345)}]}>{name}</TextView>
                    <TextView style={[styles.fontDeep14,{marginTop:Display.w1(5)}]}>共{num}个权限功能</TextView>
                    <View style={[styles.line,styles.middle,{width:Display.w1(325),flexWrap:'wrap',marginTop:Display.w1(5)}]}>
                        {arrText}
                        <View style={styles.flex}/>
                        {
                            statusText  ?
                                <TextView style={{fontSize:14, color:'#ff130b'}}>{statusText}</TextView>
                                :null
                        }
                    </View>
                    {/*<TextView style={[styles.fontBlue14,{marginTop:Display.w1(5)}]}>待处理通知</TextView>*/}
                    {/*<View style={[styles.line,styles.middle,{marginTop:Display.w1(5)}]}>*/}
                        {/*{*/}
                            {/*this.state.undeal&& this.state.undeal.length>0?*/}
                                {/*<PermissionEnterIcons data={this.state.permissions}></PermissionEnterIcons>:*/}
                                {/*<TextView style={[styles.fontBlue14]}>暂无待处理</TextView>*/}
                        {/*}*/}

                    {/*</View>*/}
                </View>
                <View style={[styles.absolute,styles.centerView, {backgroundColor:global_mainColor.mainColor,borderRadius:6,paddingLeft:6,paddingRight:6,height:Display.w1(24),top:Display.w1(100),right:Display.w1(10)}]}>
                    <TextView style={[styles.fontWhite12]}>{tags}</TextView>
                </View>
            </TouchableOpacity>
        );
    }
}
export default PermissionMerchantItem;