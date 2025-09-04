/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity} from "react-native";
import Display from "../core/Display";
import styles from "../core/styles";


class PermissionEnterIcons extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            permissions:[],
        }
    }


    static defaultProps = {
        data:null,
    }

    props : {
        data:any,
    };

    componentDidMount() {
    }
    componentWillUnmount(){
    }

    render() {

        var data = this.props.data;
        if(!data){
            return <View/>
        }

        var iconView = [];

        for(var i = 0;i<data.length;i++){
            var item = data[i];
            let index = i;
            if(item.permission){
                //货源管理
                if(item.status && item.status == 1 && item.permission && item.permission == "biz:user:merchant:permission:customerorder:manage"){
                    iconView.push(
                        <Image key={"p"+index} style={{width:Display.w1(20),height:Display.w1(20),marginLeft:Display.w1(10)}} source={require('../img/merchant/permission/orderManage.png')}></Image>
                    )
                }else if(item.status && item.status == 1 && item.permission && item.permission == "biz:user:merchant:permission:clerk:manage"){
                    iconView.push(
                        <Image key={"p"+index} style={{width:Display.w1(20),height:Display.w1(20),marginLeft:Display.w1(10)}} source={require('../img/merchant/permission/clerkMain.png')}></Image>
                    )
                }else if(item.status && item.status == 1 && item.permission && item.permission == "biz:user:merchant:permission:event:manage"){
                    iconView.push(
                        <Image key={"p"+index} style={{width:Display.w1(20),height:Display.w1(20),marginLeft:Display.w1(10)}} source={require('../img/merchant/permission/saleManage.png')}></Image>
                    )
                }else if(item.status && item.status == 1 && item.permission && item.permission == "biz:user:merchant:permission:product:manage"){
                    iconView.push(
                        <Image key={"p"+index} style={{width:Display.w1(20),height:Display.w1(20),marginLeft:Display.w1(10)}} source={require('../img/merchant/permission/storageSource.png')}></Image>
                    )
                }else if(item.status && item.status == 1 && item.permission && item.permission == "biz:user:merchant:permission:news:manage"){
                    iconView.push(
                        <Image key={"p"+index} style={{width:Display.w1(20),height:Display.w1(20),marginLeft:Display.w1(10)}} source={require('../img/merchant/permission/dynamic.png')}></Image>
                    )
                }

            }

        }
        return (
            <View style={[styles.line,styles.middle,{flexWrap:'wrap'}]}>
                {iconView}
            </View>
        );
    }
}
export default PermissionEnterIcons;
