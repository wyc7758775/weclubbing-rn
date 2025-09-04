import NavView from "./core/NavView";
import React from 'react';
import MultiView from "./component/multiview";
import {Image, TouchableOpacity, View,Clipboard,Platform} from "react-native";
import styles from "./core/styles";
import ScrollView from "./component/scrollview";
import TitleBar from "./component/TitleBar";
import api from "./core/api";
import Display from "./core/Display";
import TextView from "./component/TextView";
import Toast from "react-native-root-toast";
import constant from "./core/constant";

class ExpressDetail extends NavView {


    constructor(props) {
        super(props);

        this.expressCode = "";
        if (this.props.navigation.state.params && this.props.navigation.state.params.expressCode)
        {
            this.expressCode = this.props.navigation.state.params.expressCode;
        }

        this.state = {
            status:"content",
            data:null,
            expressCode:this.expressCode,
        };
    }

    componentDidMount() {
        //收到监听
        this.load();
    }

    componentWillUnmount(){
        // 移除监听

    }



    load =() =>{
        if(this.expressCode){
            this.setState({status:"loading"});
            console.log('里面镶嵌的参数：', this.expressCode)
            api.tracking_search(this.expressCode,this.loadOrderSuccess,this.loadOrderError)
        }
    }

    loadOrderSuccess = (status, resultCode, message, data) => {
        if(data){
            this.setState({data:data,status:"content"});
        }else{
            this.setState({status:"content"});
        }
    }

    loadOrderError = (status, resultCode, message, data) => {
        Toast.show('获取物流详情失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    copy =()=>{
        if(this.state.data && this.state.data.num){
            Clipboard.setString(this.state.data.num);
            Toast.show('已复制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else if (this.expressCode && this.expressCode.length > 0) {
            Clipboard.setString(this.expressCode);
            Toast.show('已复制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    renderContentView =()=>{
        var num = this.expressCode;
        if(this.state.data && this.state.data.num){
            num = this.state.data.num;
        }
        var status = "";
        if(this.state.data && this.state.data.status){
            status = this.state.data.status;
        }

        var name = "";
        if(this.state.data && this.state.data.comName){
            name = this.state.data.comName;
        }

        var arr = [];
        var lineView = null;
        var lineArr = [];
        if(this.state.data && this.state.data.list){
            for(var i=0;i<this.state.data.list.length;i++){
                var item = this.state.data.list[i];
                var timeday = item.time.split(" ");
                arr.push(
                    <View key={"express"+i} style={[{paddingRight:Display.w1(10),paddingLeft:Display.w1(10), marginBottom:Display.w1(10)}]}>
                        <View style={[styles.line]}>
                            <View style={[styles.center,{width:Display.w1(70)}]}>
                                <TextView style={[styles.fontNomal12]}>{timeday[0]}</TextView>
                                <TextView style={[styles.fontNomal12]}>{timeday[1]}</TextView>
                            </View>
                            <View style={[styles.center,styles.middle]}>
                                <View style={[styles.centerView, {width:Display.w1(20),height:Display.w1(20)}]}>
                                    <View style={{width:6,height:6,borderRadius:3,borderWidth:1,borderColor:"#eeeeee",backgroundColor:"#eeeeee"}}></View>
                                </View>
                                <View style={{width:1, flex:1, backgroundColor:"#eeeeee"}}></View>
                            </View>
                            <View style={[{width:Display.w1(230)}]}>
                                <TextView style={[styles.fontNomal12]}>{item.description}</TextView>
                            </View>
                        </View>

                    </View>
                )

                // if(i != 0){
                //     lineArr.push(
                //         <View key={"line"+i} style={[{marginTop:Display.w1(11),marginBottom:Display.w1(10)}]}>
                //             <View style={{width:1,height:Display.w1(50),backgroundColor:"#eeeeee"}}></View>
                //         </View>
                //     )
                // }

            }

            // lineView = <View style={[styles.absolute,{left:Display.w1(89),top:Display.w1(10)}]}>
            //     {lineArr}
            // </View>
        }



        return(
            <ScrollView>
                <View style={{height:Display.w1(10),width:constant.WINDOW.width,backgroundColor:"#eeeeee"}}></View>
                <View style={[styles.line,styles.middle,{height:Display.w1(70),marginRight:Display.w1(15),marginLeft:Display.w1(15)}]}>
                    <View style={[styles.line,styles.middle]}>
                        <TextView style={[styles.fontBlue18]}>{status}</TextView>
                        <View style={{width:Display.w1(10)}}></View>
                        <TextView style={[styles.fontDeep14]}>{name}</TextView>
                        <View style={{width:Display.w1(10)}}></View>
                        <TextView style={[styles.fontDeep14]}>{num}</TextView>
                    </View>
                    <View style={{flex:1}}></View>
                    <TouchableOpacity onPress={this.copy} style={[styles.line,styles.middle,styles.center,{width:Display.w1(40),height:Display.w1(20)
                        ,borderRadius: 2,
                        backgroundColor: "#ffffff",
                        borderStyle: "solid",
                        borderWidth: 1,
                        borderColor: "#C0C0C0"}]}>
                        <TextView style={[styles.fontNomal14]}>复制</TextView>
                    </TouchableOpacity>
                </View>
                <View style={{height:Display.w1(10),width:constant.WINDOW.width,backgroundColor:"#eeeeee"}}></View>
                <View style={{margin:Display.w1(15)}}>
                    {arr}
                    {/*{lineView}*/}
                </View>
            </ScrollView>
        )
    }



    render() {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"订单物流"}/>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default ExpressDetail;