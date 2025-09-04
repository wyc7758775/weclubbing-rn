/**
 *
 */
import React, {Component} from 'react';
import {
    Easing, View, Image, TouchableOpacity, DeviceEventEmitter
} from "react-native";
import styles from "../core/styles";
import TextView from "./TextView";
import * as Animatable from 'react-native-animatable';
import Display from "../core/Display";
import api from "../core/api";

import LinearGradient from 'react-native-linear-gradient';
import ImageCache from "./ImageCache";

class CarkCarousel extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            list:[{rank:1,name:"第一"},{rank:2,name:"第二"},{rank:3,name:"第三"},{rank:4,name:"第四"},{rank:5,name:"第五"}],
            currentIndex:0,
            view1Index:0,
            view2Index:1,
            view3Index:2,
            view4Index:3,
        }
        api.load("hotMerchantHomeCountryList",this.loadHotMerchant);
    }

    componentDidMount() {
        this.timerOut = setTimeout(()=>{
            this.timer = setInterval(this.runAnimation,2000);
        },2000);
        this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.cityEvent);
        this.listenerTaskHot = DeviceEventEmitter.addListener('hotReload',this.cityEvent);
        this.listenerHomeHot = DeviceEventEmitter.addListener('merchantHomeReload',this.cityEvent);
        this.load();
    }

    componentWillUnmount(){
        if(this.timerOut){
            clearTimeout(this.timerOut);
        }
        if(this.timer){
            clearInterval(this.timer);
        }
        this.listenerCity.remove();
        this.listenerTaskHot.remove();
        this.listenerHomeHot.remove();
    }

    static defaultProps = {
    };
    props : {
    };

    //先加载本地数据
    loadHotMerchant=()=>{
        var data = api.d.hotMerchantHomeCountryList;
        if(data){
            var arr = [];
            for(var i = 0;i<data.length;i++){
                var item = data[i];
                let index = i+1;
                item.rank = index;
                arr.push(item);
            }
            this.setState({
                list: arr,
            });
        }
    }

    cityEvent = (e) => {
        this.load();
    };

    load = () => {
        let type = 'county';
        var params = {};
        params.type = type;
        params.skip = 0;
        params.limit = 5;
        params.recommendType = "benchmarking";

        api.biz_recommend_merchant_list_filter(params, this.loadSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        if(data) {
            var arr = [];
            for(var i = 0;i<data.length;i++){
                var item = data[i];
                let index = i+1;
                item.rank = index;
                arr.push(item);
            }
            this.setState({
                list: arr,
            });
            api.save('hotMerchantHomeCountryList', data, (error) => {
            });
        }
    };

    loadError = (status, resultCode, message, data) => {
        DeviceEventEmitter.emit('taskHomeReload',null);
    };


    merchantItem = (item) =>{
        var title = "Top";
        var name = "";
        var source = null;
        if(item && item.name){
            name = item.name;
        }
        if(item && item.rank){
            title = title + item.rank;
        }

        if(item && item.bgUrls && item.bgUrls.length>0){
            source = api.toSource(item.bgUrls[0]);
        }

        return(
            <View style={[styles.centerView,{borderRadius:8,width:Display.w1(127),height:Display.w1(80),backgroundColor:"#ffffff"}]}>
                <View style={{borderRadius:8,width:Display.w1(127),height:Display.w1(80),backgroundColor:"#eeeeee"}}>
                    {
                        source ?
                            <ImageCache source={source} borderRadius={8} width={Display.w1(127)} height={Display.w1(80)}></ImageCache>:null
                    }

                </View>
                <View style={[styles.absolute, styles.centerView, {
                    top: 0,
                    left: 0,
                    backgroundColor: global_mainColor.mainColor,
                    borderBottomRightRadius: 8,
                    borderTopLeftRadius: 8,
                    paddingVertical: 1,
                    paddingHorizontal: Display.w1(6),
                    minWidth:Display.w1(48),
                }]}>
                    <TextView style={{fontSize:10, color:"#ffffff"}}>{'标杆企业'}</TextView>
                </View>
                <LinearGradient colors={["#37424D00","#0B0D0F"]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
                                style={[styles.absolute, styles.centerView, {
                                    bottom: 0,
                                    borderBottomRightRadius: 8,
                                    borderBottomLeftRadius: 8,
                                    height: Display.w1(24),
                                    width: Display.w1(127)
                                }]}
                >
                    <TextView style={{fontSize:10, color:"#ffffff", maxWidth:Display.w1(110)}} numberOfLines={1}>{name}</TextView>
                </LinearGradient>
            </View>
        )
    }

    animate1 = (translationType, pivotPoint)=> {
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 1,
                [translationType]: 0,
            },
            0.6: {
                opacity: 0.4,
                [translationType]: pivotPoint/4,
            },
            1: {
                opacity: 0,
                [translationType]:  pivotPoint/2,
            },
        };
    }

    animate2 = (translationType, pivotPoint)=> {
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0.6,
                scale:0.83,
                [translationType]: pivotPoint,
            },
            0.6: {
                opacity: 0.7,
                scale:0.9,
                [translationType]: pivotPoint/2,
            },
            1: {
                opacity: 1,
                scale:1,
                [translationType]: 0,
            },
        };
    }

    animate3 = (translationType, pivotPoint)=> {
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0.3,
                scale:0.67,
                [translationType]: pivotPoint,
            },
            0.6: {
                opacity: 0.5,
                scale:0.7,
                [translationType]: pivotPoint-Display.w1(20),
            },
            1: {
                opacity: 0.6,
                scale:0.83,
                [translationType]: Display.w1(40),
            },
        };
    }

    animate4 = (translationType, pivotPoint)=> {
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0,
                scale:0.4,
                [translationType]: pivotPoint,
            },
            0.6: {
                opacity: 0.1,
                scale:0.5,
                [translationType]: pivotPoint,
            },
            1: {
                opacity: 0.3,
                scale:0.67,
                [translationType]: pivotPoint,
            },
        };
    }

    runAnimation = () =>{
        var index = this.state.currentIndex%4;
        if(this.firstView){
            if(index == 0){
                this.firstView.animate(this.animate1("translateX",-Display.w1(125)));
            }else if(index == 1){
                this.firstView.animate(this.animate4("translateX",Display.w1(80)));
                if(this.state.view1Index == 0){
                    this.setState({view1Index:4});
                }else{
                    this.setState({view1Index:this.state.view1Index-1});
                }
            }else if(index == 2){
                this.firstView.animate(this.animate3("translateX",Display.w1(80)));
            }else if(index == 3){
                this.firstView.animate(this.animate2("translateX",Display.w1(40)));
            }
        }
        if(this.secondView){
            if(index == 0){
                this.secondView.animate(this.animate2("translateX",Display.w1(40)));
            }else if(index == 1){
                this.secondView.animate(this.animate1("translateX",-Display.w1(125)));
            }else if(index == 2){
                this.secondView.animate(this.animate4("translateX",Display.w1(80)));
                if(this.state.view2Index == 0){
                    this.setState({view2Index:4});
                }else{
                    this.setState({view2Index:this.state.view2Index-1});
                }

            }else if(index == 3){
                this.secondView.animate(this.animate3("translateX",Display.w1(80)));
            }
        }

        if(this.threeView){
            if(index == 0){
                this.threeView.animate(this.animate3("translateX",Display.w1(80)));
            }else if(index == 1){
                this.threeView.animate(this.animate2("translateX",Display.w1(40)));
            }else if(index == 2){
                this.threeView.animate(this.animate1("translateX",-Display.w1(125)));
            }else if(index == 3){
                this.threeView.animate(this.animate4("translateX",Display.w1(80)));
                if(this.state.view3Index == 0){
                    this.setState({view3Index:4});
                }else{
                    this.setState({view3Index:this.state.view3Index-1});
                }
            }
        }

        if(this.fourView){
            if(index == 0){
                this.fourView.animate(this.animate4("translateX",Display.w1(80)));
                if(this.state.currentIndex!=0){
                    if(this.state.view4Index == 0){
                        this.setState({view4Index:4});
                    }else{
                        this.setState({view4Index:this.state.view4Index-1});
                    }
                }
            }else if(index == 1){
                this.fourView.animate(this.animate3("translateX",Display.w1(80)));
            }else if(index == 2){
                this.fourView.animate(this.animate2("translateX",Display.w1(40)));
            }else if(index == 3){
                this.fourView.animate(this.animate1("translateX",-Display.w1(125)));
            }
        }

        var index1 = (this.state.currentIndex+3)%4;
        var index2 = (this.state.currentIndex+2)%4;
        var index3 = (this.state.currentIndex+1)%4;
        var index4 = this.state.currentIndex%4;
        this.firstView && this.firstView.setNativeProps({zIndex:index1+200});
        this.secondView && this.secondView.setNativeProps({zIndex:index2+200});
        this.threeView && this.threeView.setNativeProps({zIndex:index3+200});
        this.fourView && this.fourView.setNativeProps({zIndex:index4+200});
        this.setState({currentIndex:this.state.currentIndex+1});
    }

    viewFirst = (data) =>{
        if (!data) {
            return null;
        }

        var item = this.merchantItem(data);
        return(
            <Animatable.View style={[styles.absolute,{top:0,opacity:1,transform:[{scale:1}]}]} ref={(ref)=>{this.firstView = ref;}}>
                {item}
            </Animatable.View>
        )
    }

    viewSecond = (data) =>{
        if (!data) {
            return null;
        }

        var item = this.merchantItem(data);
        return(
            <Animatable.View style={[styles.absolute,{top:0,opacity:0.6,transform:[{scale:0.83},{translateX:Display.w1(40)}]}]} ref={(ref)=>{this.secondView = ref;}}>
                {item}
            </Animatable.View>
        )
    }

    viewThree = (data) =>{
        if (!data) {
            return null;
        }

        var item = this.merchantItem(data);
        return(
            <Animatable.View style={[styles.absolute,{top:0,opacity:0.3,transform:[{scale:0.67},{translateX:Display.w1(80)}]}]} ref={(ref)=>{this.threeView = ref;}}>
                {item}
            </Animatable.View>
        )
    }

    viewFour= (data) =>{
        if (!data) {
            return null;
        }

        var item = this.merchantItem(data);
        return(
            <Animatable.View style={[styles.absolute,{top:0,opacity:0,transform:[{scale:0},{translateX:Display.w1(80)}]}]} ref={(ref)=>{this.fourView = ref;}}>
                {item}
            </Animatable.View>
        )
    }

    viewFive= (data) =>{
        var item = this.merchantItem(data);
        return(
            <Animatable.View style={[styles.absolute,{top:0,opacity:0,transform:[{scale:0},{translateX:Display.w1(80)}]}]} ref={(ref)=>{this.fourView = ref;}}>
                {item}
            </Animatable.View>
        )
    }

    render() {
        var viewFirst = this.viewFirst(this.state.list[this.state.view1Index]);
        var viewSecond = this.viewSecond(this.state.list[this.state.view2Index]);
        var viewThree = this.viewThree(this.state.list[this.state.view3Index]);
        var viewFour = this.viewFour(this.state.list[this.state.view4Index]);

        return(
            <View style={[styles.centerView,{width:Display.w1(170),height:Display.w1(80)}]}>
                <View style={[styles.absolute,{top:0,left:4}]}>
                    {viewFour}
                    {viewThree}
                    {viewSecond}
                    {viewFirst}
                </View>
                {/*<View  ref={(ref)=>{this.threeParentView = ref;}}  style={[styles.absolute,{left:Display.w1(10)}]}>*/}
                   {/**/}
                {/*</View>*/}
                {/*<View ref={(ref)=>{this.secondParentView = ref;}} style={[styles.absolute,{left:Display.w1(10)}]}>*/}
                    {/**/}
                {/*</View>*/}
                {/*<View ref={(ref)=>{this.firstParentView = ref;}} style={[styles.absolute,{left:Display.w1(10)}]}>*/}
                   {/**/}
                {/*</View>*/}
            </View>
        );
    }

}
export default CarkCarousel;