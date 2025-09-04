/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter} from "react-native";

import press from '../core/press';
import styles from '../core/styles';
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import * as util from "../core/util";

class FreightListItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            bShowMore:false,
        };
    }

    static defaultProps = {
        onPress:null,
        data:null,
        expressDelete:null,
        editeExpress:null,
        copyNewExpress:null,
    };

    props : {
        onPress:PropTypes.func,
        expressDelete:PropTypes.func,
        editeExpress:PropTypes.func,
        copyNewExpress:PropTypes.func,
        data:any,
    };

    delExpress =()=>{
        if(this.props.expressDelete){
            this.setState({bShowMore:false});
            this.props.expressDelete(this.props.data);
        }
    }

    editeExpress = () =>{
        if(this.props.editeExpress){
            this.setState({bShowMore:false});
            this.props.editeExpress(this.props.data);
        }
    }

    copyNewExpress = () =>{
        if(this.props.copyNewExpress){
            this.setState({bShowMore:false});
            this.props.copyNewExpress(this.props.data);
        }
    }

    render() {
        //取包邮省份
        var data = this.props.data;
        if(data){
            var freeShippstr = "";
            var freeShippNum = 0;
            var payAreastr = "";
            var payAreaNum = 0;
            var name = '';
            if(data.name){
                name = data.name;
            }

            if(data.freeShippAreaList && data.freeShippAreaList.length>0)
            {
                freeShippNum = data.freeShippAreaList.length;
                if(data.freeShippAreaList.length>5){
                    for(var i=0;i<5;i++)
                    {
                        freeShippstr+=data.freeShippAreaList[i].provinceName+",";
                    }
                }else{
                    for(var i=0;i<data.freeShippAreaList.length;i++){
                        freeShippstr+=data.freeShippAreaList[i].provinceName+",";
                    }
                }
                freeShippstr=freeShippstr.substr(0,freeShippstr.length-1);
            }
            //取付费省份
            if(data.payAreaList && data.payAreaList.length>0)
            {
                payAreaNum = data.payAreaList.length;
                if(data.payAreaList.length>5)
                {
                    for(var i=0;i<5;i++)
                    {
                        payAreastr+=data.payAreaList[i].provinceName+",";
                    }

                }else{
                    for(var i=0;i<data.payAreaList.length;i++)
                    {
                        payAreastr+=data.payAreaList[i].provinceName+",";
                    }
                }
                payAreastr=payAreastr.substr(0,payAreastr.length-1);
            }
        }else{
            return null
        }

        let time = null;
        if (data.modifiedTime) {
            time = data.modifiedTime;
        }else if (data.createdTime) {
            time = data.createdTime;
        }

        return (
            <TouchableOpacity onPress={press.onPress(this.props.onPress, this.props.data)}>
                <TextView style={[{marginLeft:Display.w1(15),marginRight:Display.w1(15),marginTop:Display.w1(10),height:Display.w1(20),fontSize:14,color:"#37424D"}]}>{name}</TextView>
                <View style={[styles.line]}>
                    <TextView style={[styles.fontBlue12,{marginTop:Display.w1(12),marginBottom:Display.w1(12),marginLeft:Display.w1(15),height:Display.w1(17)}]}>{data.chargeType == 1 ? "按重量计费":"按件数计费"}</TextView>
                    <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(14),marginBottom:Display.w1(14),backgroundColor :"#eeeeee", width:Display.w1(2)}} />
                    {
                        time ?
                            <TextView style={[styles.contentSmall,{marginTop:Display.w1(12),marginBottom:Display.w1(12),marginLeft:Display.w1(8),height:Display.w1(17)}]}>{"最后编辑日期："}{util.format(new Date(time), "YYYY年MM月DD日")}</TextView>
                            :null
                    }
                </View>
                <TextView style={[styles.fontNomal10,{marginLeft:Display.w1(15)}]}>
                    {
                        Number(freeShippNum) > 0? `包邮配送:${freeShippstr}等${freeShippNum}个区域包邮`: `包邮配送:无`
                    }
                    
                </TextView>
                <TextView style={[styles.fontNomal10,{marginLeft:Display.w1(15)}]}>
                    {
                        Number(payAreaNum) > 0? `买家付费:${payAreastr}等${payAreaNum}个区域`: '买家付费:无'
                    }
                </TextView>
                <View style={{marginLeft:Display.w1(15), marginTop:Display.w1(10),marginBottom:Display.w1(10),backgroundColor :"#eeeeee", height:0.5}} />
                <View style={[styles.line, styles.middle, styles.right, {height:Display.w1(40), marginBottom:Display.w1(10)}]}>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(80), borderRadius:14, borderColor: global_mainColor.mainColor, borderWidth: 1, height:Display.w1(28), marginRight:Display.w1(15)}]}
                                      onPress={press.onPress(() => {
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'UseFreight', options:{logistictempCode:data.code}});
                    })} >
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>使用情况</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(80), borderRadius:14, borderColor: "#808080", borderWidth: 1, height:Display.w1(28), marginRight:Display.w1(15)}]}
                                      onPress={press.onPress(this.copyNewExpress)}>
                        <TextView style={{fontSize:12, color:'#808080'}}>复制新建</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(60),height:Display.w1(30)}]} onPress={press.onPress(() => { this.setState({bShowMore:!this.state.bShowMore})})} >
                        <TextView style={[styles.fontDeep12]}  >更多</TextView>
                    </TouchableOpacity>
                </View>

                {
                    this.state.bShowMore ?
                        <View style={[styles.absolute, {right:0, bottom:Display.w1(50), padding:5}]}>
                            <View style={[{width:Display.w1(75), height:Display.w1(75), borderRadius:3, backgroundColor:'#ffffff',
                                shadowColor: "#eeeeee",
                                shadowOffset: { width: 0, height: 0 },
                                shadowOpacity: 1,
                                shadowRadius: 3,
                                elevation: 4,
                            }]}>
                                <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                  onPress={press.onPress(this.delExpress)}
                                >
                                    <TextView style={{fontSize:12, color:'#000000'}}>删除模板</TextView>
                                </TouchableOpacity>
                                <View style={{height:0.5, backgroundColor:'#eeeeee', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                                <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                  onPress={press.onPress(this.editeExpress)}
                                >
                                    <TextView style={{fontSize:12, color:'#000000'}}>编辑模板</TextView>
                                </TouchableOpacity>
                            </View>
                        </View>
                        :null
                }
            </TouchableOpacity>
        );
    }
}
export default FreightListItem;
