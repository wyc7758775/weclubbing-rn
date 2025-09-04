/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {TouchableOpacity, View,} from "react-native";
import styles from "./core/styles";
import TextView from "./component/TextView";
import TextInput from "./component/textinput";
import Divider from "./component/Divider";
import ArrowRight from "./component/ArrowRight";
import * as Display from "./core/Display";
import MySwtich from "./component/MySwtich";
import constant from "./core/constant";
import AddressView from "./MineAddressView";
class MerchantProductFillOder extends Component<{}> {

    constructor(props) {
        super(props);
        this.state={
            linkman:"",
            phone:"",
            PCityArea:"",
            XXAddress:"",
            showReward:true,
        }
    }

    static defaultProps = {
        stroke:'#999999',
        strokeWidth:1,
        width:14,
        height:8,
    };

    props : {
        stroke:any,
        strokeWidth:PropTypes.number,
        width:PropTypes.number,
        height:PropTypes.number,
    };

    dissmissFun  = () =>{
        this.setState({showReward:false});
    }

    showReward = () =>{
        this.setState({showReward:true});
    }

    closeReward = (area) =>{

        var labelArr = [];
        var labelArrId = [];

        for (let item of area) {

            labelArr.push(item.label);
            labelArrId.push(item.value);
        }

        this.state.provinceName = labelArr[0];
        this.state.provinceCode = labelArrId[0];

        this.state.cityName = labelArr[1];
        this.state.cityCode = labelArrId[1];

        this.state.areaName = labelArr[2];
        this.state.areaCode = labelArrId[2];

        // let jj = labelArr.toString();
        // let PCityArea =  this.state.provinceName + this.state.cityName + this.state.areaName;
        let PCityArea = null;
        if(this.state.provinceName != null && this.state.cityName != null && this.state.areaName!= null){
            PCityArea =  this.state.provinceName + this.state.cityName + this.state.areaName;
        }else if(this.state.cityName == null){
            PCityArea =  this.state.provinceName;
        }else if(this.state.areaName == null){
            PCityArea =  this.state.provinceName + this.state.cityName;
        }

        this.setState({PCityArea:PCityArea});

        this.setState({showReward:false});

    }

    render() {
        return (
            <View style={{marginRight:Display.w1(15),marginLeft:Display.w1(15)}}>
                <View style={[styles.centerView]}>
                    <TextView style={{fontSize:18,color:"#323232",fontWeight:'400',}}>填写订单</TextView>
                </View>
                <View style={[{backgroundColor: '#FFFFFF'}]}>
                    <View style={styles.padding10}>
                        <View style={[styles.editLine,{height:45}]}>
                            <TextView style={styles.editHeader}>收  件  人:</TextView>
                            <TextInput onChangeText={(content) => { this.setState({linkman: content}) }}
                                       placeholder="" underlineColor='#ffffff'
                                       style={[styles.edit,{color:'#656565',}]}
                                       value={this.state.linkman}
                                       secureTextEntry={false}/>
                        </View>
                        <Divider backgroundColor ={"#E5E5E5"} height={Display.w(5)}/>
                        <View style={[styles.editLine,{height:45}]}>
                            <TextView style={styles.editHeader}>手机号码:</TextView>
                            <TextInput onChangeText={(content) => {
                                //限制数字形式
                                var re = /^[0-9]*$/;
                                if(re.test(content)){
                                    this.setState({phone: content});
                                }
                            }}
                                       keyboardType="numeric"
                                       placeholder="" underlineColor='#ffffff'
                                       style={[styles.edit,{color:'#656565',}]}
                                       value={this.state.phone}
                                       maxLength={11}
                                       secureTextEntry={false}/>
                        </View>
                        <Divider backgroundColor ={"#E5E5E5"} height={Display.w(5)}/>
                        <View style={[styles.editLine,{height:45}]}>
                            <TextView style={styles.editHeader}>省  市  区:</TextView>
                            <View style={styles.flex}></View>
                            <TouchableOpacity onPress={this.showReward} style={[ styles.middle]}>
                                <TextView style={[styles.fontSize16, {color:'#9B9B9B'}]}>{this.state.PCityArea}</TextView>
                            </TouchableOpacity>
                            <View style={[styles.marginLeft8]}><ArrowRight/></View>
                        </View>
                        <Divider backgroundColor ={"#E5E5E5"} height={Display.w(5)}/>
                        <Divider backgroundColor ={"#ffffff"} height={Display.w(20)}/>
                        <View style={[styles.editLine]}>
                            <TextView style={styles.editHeader}>详细地址:</TextView>
                            <TextInput onChangeText={(content) => { this.setState({XXAddress: content})}}
                                       placeholder=""
                                       style={[{color:'#656565', flex: 1,fontSize: 16,}]}
                                       value={this.state.XXAddress}
                                       multiline = {true}
                                       secureTextEntry={false}
                                       blurOnSubmit={true}
                            />

                        </View>
                        <View style={{height:30}}></View>
                    </View>
                </View>
                <View style={[styles.editLine,{height:44,backgroundColor: '#FFFFFF',marginTop: 20}]}>

                    <TextView style={[styles.editHeaderAddress,styles.padding10]}>设置为默认地址</TextView>
                    <View style={styles.flex}></View>
                    <MySwtich
                        checkedColor={global_mainColor.mainColor}
                        unCheckColor={'#c7c7c7'}
                        left={-16}
                        state={this.state.switchStatus1}
                        onCheckChangeListener={(isCheck)=>{
                            if (isCheck){
                                this.setState({switchStatus1:1});
                                this.theOpen();
                            }else{
                                this.setState({switchStatus1:0});
                                this.theDown();
                            }
                        }}
                    />
                </View>

                {
                    this.state.showReward  ?
                        <TouchableOpacity style={[styles.absolute,{width: constant.WINDOW.width, height:constant.WINDOW.height / 2,backgroundColor:'#000000',opacity:0.3}]} onPress={this.dissmissFun}>
                        </TouchableOpacity>
                        :null
                }

                {
                    this.state.showReward  ?
                        <View style = {[styles.absolute,{marginTop:constant.WINDOW.height / 2,height:constant.WINDOW.height / 2,width: constant.WINDOW.width}]}>
                            <AddressView commitFun={(area) => this.closeReward(area)}
                                         dissmissFun={() => this.dissmissFun()}/>
                        </View>
                        :null
                }

            </View>
        );
    }
}
export default MerchantProductFillOder;